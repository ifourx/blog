# 2s-ui 面板

使用 [2s-ui 面板](https://github.com/shenaba/2s-ui)

## 入站

vless + reallity

## issue

### 使用 hyteria2 协议配置端口跳跃不生效 [2s-ui#324](https://github.com/shenaba/2s-ui/issues/324)

- 是否放行了udp端口

- 确认默认网卡并重定向UDP跳跃端口到指定端口

::: code-group

```sh [nftables]
# 表名: my_table  链名: my_preroute
nft add table inet my_table

# 建链并绑定到 hook prerouting
nft add chain inet my_table my_preroute '{ type nat hook prerouting priority dstnat; }'

# add rule
nft add rule inet my_table my_preroute iifname "eth0" udp dport 20000-30000 redirect to :32910
```

```sh [iptables]
# 确认默认路由网卡
ip route show default

# 查看端口转发
iptables -t nat -L PREROUTING -n -v

# 如果没有, 则添加NAT转发
# 替换eth0为实际网卡名
# 替换 20000:30000 为实际端口段
# 替换 33745 为实际重定向的端口
iptables -t nat -A PREROUTING -i eth0 -p udp --dport 20000:30000 -j REDIRECT --to-ports 32910

# 删除nat规则
iptables -t nat -L PREROUTING -n -v --line-numbers
iptables -t nat -D PREROUTING ${line-numbers}
```

:::

### hyteria2 开启 obfs

入站如果没有开启 obfs, 会有概率导致 QUIC 的协议特征被识别, 从而被分类打进低优先级 QoS 桶;

使用 `salamander` 改变流量外形, 对抗"被分类".

## Rules

### clash 分流规则

[clash规则](https://testingcf.jsdelivr.net/gh/ifourx/rules@main/rules.yaml)

### shadowrocket 分流规则

[国内外划分](https://github.com/Johnshall/Shadowrocket-ADBlock-Rules-Forever#%E5%9B%BD%E5%86%85%E5%A4%96%E5%88%92%E5%88%86)

[国内外划分 + 去除广告](https://github.com/Johnshall/Shadowrocket-ADBlock-Rules-Forever#%E5%9B%BD%E5%86%85%E5%A4%96%E5%88%92%E5%88%86--%E5%B9%BF%E5%91%8A)

### 网速影响

- 上千行的代理规则，会对上网速度产生影响吗？

  > 我之前也认为这是一个每次网络数据包经过都会执行一次的规则文件，逐行匹配规则，所以需要尽可能精简。但后来和 SR 作者交流后发现这是一个误区，SR 在每次加载规则时都会生成一棵搜索树，可以理解为对主机名从后往前的有限状态机 DFA，并不是逐行匹配，并且对每次的匹配结果还有个哈希缓存。
  >
  > 换句话说，2000 行的规则和 50 行的规则在 SR 中均为同一量级的时间复杂度 O(1)。

- 无法正常跳转 Safari 对 google.cn 的请求
  > 轻击配置 -> 轻击本地文件中正在使用的规则文件后的ℹ️ -> HTTPS 解密 -> 将右上角开关启动 -> 安装证书 -> 允许 -> 打开系统设置 -> 已下载描述文件 -> 安装 -> 输入密码 -> 安装 -> 通用 -> 关于本机 -> 证书信任设置 -> 对刚刚安装的根证书完全信任 即可正常跳转。

## DNS fake-ip mode

**依赖拦截能力**：`HTTP/SOCKS` 代理模式下，fake-ip 基本用不上（浏览器用系统 DNS，根本不问 Clash）；它的价值体现在 `TUN/redir` 场景。

### fake-ip 模式下的时序

假设有如下配置: [rules.yaml](https://github.com/ifourx/rules/blob/main/rules.yaml#L2-L41)

```yaml [rules]
rules:
  - GEOSITE,private,DIRECT
  - GEOIP,private,DIRECT,no-resolve
  - GEOSITE,category-ads-all,REJECT
  - RULE-SET,MyDirect,DIRECT
  - RULE-SET,MyProxy,PROXY
  - GEOSITE,steam@cn,DIRECT
  - GEOSITE,steam,PROXY
  - GEOSITE,geolocation-!cn,PROXY # [!code ++] 新增
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,PROXY
```

- 访问 `www.taobao.com`
  1. 浏览器查 DNS → Clash DNS
  2. 查 `fake-ip-filter`：没命中 → 立即返回 198.18.0.5，此刻不发任何上游查询. 真正的 `nameserver-policy` 这时根本没参与
  3. 浏览器连接 198.18.0.5:443 → TUN 拦截 → 通过假 IP 表反查出域名 `www.taobao.com`
  4. rules: ... -> `GEOSITE,cn,DIRECT` 命中（只看域名，不需要 IP）→ 判定直连
  5. 因为要直连, 所以需要真实 IP → 这时才做真实解析：`nameserver-policy` 命中 `geosite:cn` → 用 `doh.pub` 查询 → 拿到真实 IP
  6. 连接真实IP

---

- 访问 `www.google.com`
  1. 浏览器查 DNS → Clash DNS
  2. 查 `fake-ip-filter`：没命中 → 立即返回 198.18.0.6
  3. 浏览器连接 198.18.0.6:443 → TUN 拦截 → 通过假 IP 表反查出域名 `www.google.com`
  4. rules: ... -> `GEOSITE,cn,DIRECT` 不命中 -> 轮到 `GEOIP,CN,DIRECT`, 但假IP无法判断真实归属地 -> 触发真实解析: `nameserver-policy` 未命中 "geosite:cn,private" → 命中 "geosite:geolocation-!cn" -> 用 "https://8.8.8.8/dns-query#PROXY" 查询 - > 拿到真实IP
  5. 真实 IP 不属于 CN → MATCH,PROXY → 走代理

  注意第 4 步：这次本地解析其实是白做的——既然最终走代理，域名本来会交给远端解析, 这就是 GEOIP 规则在 fake-ip 下的代价(一次多余的本地查询)

  所以更好的写法是把 `GEOSITE,geolocation-!cn,PROXY` 放在 GEOIP 前面，让“肯定走代理的域名”提前按名字命中，根本不用解析
