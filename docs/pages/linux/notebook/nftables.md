# nftables

## 模型

```text
family（地址族，决定管 IPv4 还是 IPv6）
  |
  └── table（你自己起的命名容器）
        |
        └── chain（规则列表，"base chain"可绑定到内核钩子）
              |
              └── rule（匹配条件 + 动作）
```

- **family**: `ip`(v4), `ip6`(v6), `inet`(v4+v6), `arp`, `bridge`, `netdev`
- **table**: 自定义表, 名字随便起
- **chain**: 包含很多规则的一个集合, 钩子会处理相应的"base chain"; 普通链(regular chain)不绑钩子, 只能被 `jump/goto` 调用.
- **rule**: 规则 `accept`, `drop`, `queue`, `continue`, `return`, `jump chain_name`, and `goto chain_name`

### 钩子(hook)

数据包流程图
::: tip
`input` 和 `forward` 是**互斥**的: 一个包要么进本机, 要么被转发, 不会两个都走

`prerouting` / `postrouting` 是所有包都要经过的公共通道
:::

```
                  ┌──────────────┐
   网卡收包 ─────► │  prerouting  │
                  └──────┬───────┘
                         ▼
                  ┌──────────────┐
                  │   路由判断    │
                  └──┬────────┬──┘
          给本机 ────┘        └──── 要转发
             ▼                      ▼
      ┌─────────────┐        ┌─────────────┐
      │ input       │        │ forward     │
      └──────┬──────┘        └──────┬──────┘
             ▼                      │
        本机进程                     │
             │                      │
             ▼                      │
      ┌─────────────┐               │
      │ output      │               │
      └──────┬──────┘               │
             └──────────┬───────────┘
                        ▼
                  ┌──────────────┐
                  │ postrouting  │
                  └──────┬───────┘
                         ▼
                      网卡发出
```

### 链(chain)

#### 基础链(base chain)

> 绑定到上面的5个内核钩子. 格式: type <链类型> hook <钩子名> priority <优先级> policy <策略>

- 链类型: 常用nat和filter
  - nat: 源地址转换(SNAT/`masquerade`), 目标地址转换(DNAT/`dnat`), 或端口重定向(`redirect`)
  - filter: 用于数据包的过滤, 如`accept`, `drop`

## 重载和持久化

```sh
# flush ruleset
echo "flush ruleset" > /tmp/nftables

# dump the current ruleset
nft -s list ruleset >> /tmp/nftables

# 不重载, 只做语法检查(dry-run)
nft -c -f /tmp/nftables

# edit then apply your changes
nft -f /tmp/nftables

# 持久化(先备份原始文件再替换)
cp /etc/nftables.conf /etc/nftables.conf.bak
cp /tmp/nftables /etc/nftables.conf

# 开机自启
systemctl enable --now nftables

# 开机是否自启和当前状态的验证
systemctl is-enabled nftables
systemctl status nftables
```

## 例子

添加规则语法模板: `nft add rule <family> <table> <chain> <rule>`

```sh
# 看内核里实际生效的规则（最权威）
sudo nft list ruleset

# 先看配置文件内容，确认不会误放行/误拒绝
cat /etc/nftables.conf

# 1. 创建一个family为inet, table为mytest的table
sudo nft add table inet mytest

# 2. 创建一条绑定input钩子的名为mychain的基础链(链名可以自定义)
sudo nft add chain inet mytest mychain '{ type filter hook input priority 0; policy accept;}'

# 3. 在mychain上添加规则: 放行22/tcp端口
sudo nft add rule inet mytest mychain tcp dport 22 accept
# 3.1 按源地址
sudo nft add rule inet mytest mychain ip saddr 192.168.1.0/24 accept
sudo nft add rule inet mytest mychain ip saddr !=10.0.0.5 drop
# 3.2 按端口
sudo nft add rule inet mytest mychain tcp dport 80 accept
sudo nft add rule inet mytest mychain tcp dport 8000-8100 accept
sudo nft add rule inet mytest mychain tcp dport { 22, 80, 443 } accept # [!code warning] 注意花括号的空格, 避免被shell展开
# 3.3 按接入口
sudo nft add rule inet mytest mychain iifname "eth0" accept
sudo nft add rule inet mytest mychain iifname "lo" accept
# 3.4 协议 + 传输层端口（一条规则同时管 TCP/UDP，比如 DNS）
sudo nft add rule inet mytest mychain meta l4proto { tcp, udp } th dport 53 accept

# 4. 删除
nft delete chain inet mytest mychain # 删链
nft delete table inet mytest # 删表
nft flush table inet mytest # 清空表内规则, 保留表

# 4.1 删除mychain中的某条rule
nft -a list chain inet mytest mychain # 查看并拿到handle
nft delete rule inet mytest mychain handle <N>
```

端口重定向

```sh
# 表名: hy2  链名: my_preroute
nft add table inet hy2
nft add chain inet hy2 my_preroute '{ type nat hook prerouting priority dstnat; }'
nft add rule inet hy2 my_preroute iifname "eth0" udp dport 20000-30000 redirect to :33745
```

## `/etc/nftables.conf`

```sh
#!/usr/sbin/nft -f

flush ruleset

table inet my_table {
    set LANv4 {
		type ipv4_addr
		flags interval

		elements = { 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16 }
	}

	set LANv6 {
		type ipv6_addr
		flags interval

		elements = { fd00::/8, fe80::/10 }
	}

	chain my_input {
		type filter hook input priority filter; policy drop;

        iif lo accept comment "Allow loopback traffic"
        ct state invalid drop comment "Drop invalid connections"
        fib daddr . iif type != { local, broadcast, multicast } drop comment "Drop packets if the destination IP address is not configured on the incoming interface (strong host model)"
        # 连接追踪状态为{ established, related, dnat }直接放行
        ct state { established, related } accept comment "Accept traffic originated from us"

        meta l4proto { icmp, ipv6-icmp } accept comment "Accept ICMP"
        # ip protocol igmp accept comment "Accept IGMP"

        # udp dport mdns ip6 daddr ff02::fb accept comment "Accept mDNS"
		# udp dport mdns ip daddr 224.0.0.251 accept comment "Accept mDNS"

        ip6 saddr @LANv6 accept comment "Connections from private IP address ranges"
		ip saddr @LANv4 accept comment "Connections from private IP address ranges"

		# meta l4proto { tcp, udp } th dport { http, https, 8008, 8080, 8000-8100, 9000-9100 } accept
        tcp dport { 22, 80, 443, 998, 2095, 2096, 5201, 32920 } accept # [!code warning] 998
        udp dport { 32910 } accept # [!code warning] 32910

        counter comment "Count any other traffic"
	}

    chain my_preroute {
        type nat hook prerouting priority dstnat; policy accept;
        iifname "eth0" udp dport 20000-30000 counter redirect to :32910  # [!code warning] 将 20000-30000/udp nat 到 :32910; counter: 计数
    }

	chain my_forward {
		type filter hook forward priority filter; policy accept;
	}

	chain my_output {
		type filter hook output priority filter; policy accept;
	}
}
```

## Troubleshooting

### working with docker
