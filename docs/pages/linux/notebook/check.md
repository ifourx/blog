# check

## ss

```sh asd
sudo ss -ntulp

-n, --numeric 不解析服务名, 直接显示ip和端口
-t, --tcp 仅显示 TCP sockets
-u, --udp 仅显示 UDP sockets
-l, --listening 仅显示监听(LISTEN)状态的sockets
-p, --processes 显示占用sockets的进程(需要有root权限)
```

## IP

```sh
# -br, -brief 简洁输出基础信息
ip -br a

# 查看本机公网IPv6
curl -6 https://ipinfo.io/ip

# 查看路由表
# default是兜底路由表, via后是下一跳网关, dev后是出口(物理或虚拟)网卡
ip route show [default]

# 查询本机发往目标 IP 的路径, src: 内核自动选择的本机源 IP
ip route get 8.8.8.8
```

## MTR

```sh
mtr -rwzc 20 107.148.246.3

-r --report 跑完后一次性打印结果
-w --report-wide 显示完整的主机名
-z --show-ips 同时显示ip地址
-c 20 --count 每个节点发送20个探测包, 默认只有10个
```

## DNS查询

排查问题用 `dig` | ~~`nslookup`~~, 日常简洁使用 `host`

```sh
dig example.com                  # A 记录
dig example.com AAAA             # IPv6
dig @1.1.1.1 example.com         # 指定 DNS 服务器

host example.com
```

## iperf3

默认行为: **tcp协议**/10s/单条流/端口5201/客户端发,服务端收(所以默认测的是客户端"上行")

```sh
# 服务端, 记得防火墙放行相应端口
iperf3 -s -p 5021

# 客户端：测下行、1 条流、30 秒、
iperf3 -Rc 179.255.100.100 -p 5021 -P 1 -t 30
# 客户端: 默认测试客户端的上传(客户端 -> 服务器)
iperf3 -c 179.255.100.100 -p 5021 -P 1 -t 30

-s 服务端
-c <host> 客户端
-p 5201 指定端口
-t 60 持续60s(默认10s)
-i 1 每1s打印一次中间结果
-P 4 并发4条流(默认1条)
-R 反向: 服务端发, 客户端收
--bidir 双向同时测
-u UDP模式(排查丢包和抖动)
-b 1G 限速, UDP下必须指定(默认只有 1 Mbit/s)
-4 强制IPv4
-6 强制IPv6
```

::: tip net.ipv4.tcp_rmem
Linux 内核中用于控制 **TCP 接收缓冲区（Receive Buffer）** 大小的内核参数 (单位: 字节Byte).  
这个参数直接决定了系统为单个tcp连接分配多少内存来暂存接收到的数据(在应用程序通过`read()`读走之前), 从而影响网络吞吐量和内存占用.
:::

```sh
# 查看(单位: 字节Byte)
sysctl net.ipv4.tcp_rmem
cat /proc/sys/net/ipv4/tcp_rmem

# 临时修改
sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 16777216"

# 永久修改: `/etc/sysctl.conf` , 然后 sudo sysctl -p 使其立即生效, 单位为字节Byte
net.ipv4.tcp_rmem = 4096 131072 16777216
```

::: tip BDP(Bandwidth-Delay Product, 带宽延迟积)
一个往返时延(RTT)内, 网络链路上最多能容纳的数据量.

确保单条TCP连接在收到对端ACK确认前, **TCP 接收缓冲区（Receive Buffer）**足以容纳"在途数据"
:::

BDP 表示在一个往返时延（RTT）内，网络链路上最多能容纳的数据量：

$$\text{BDP (Bytes)} = \frac{\text{带宽 (bps)} \times \text{RTT (s)}}{8}$$

工程上常用 **Mbps** 和 **ms** 计算, 推导:

$$\text{Mbps} \times 10^6\text{ bit/s} \times (\text{RTT}_{\text{ms}} \times 10^{-3}\text{ s}) \div 8\text{ bit/Byte} = \text{Mbps} \times \text{RTT}_{\text{ms}} \times 125$$

所以换算为字节的快捷公式为：

$$\text{BDP (Bytes)} = \text{带宽 (Mbps)} \times \text{RTT (ms)} \times 125$$

<!-- $$\text{BDP (MB)} = \text{带宽 (Mbps)} \times \text{RTT (ms)} \div 8000$$ -->

同理可得**单流吞吐量**(1条tcp链接):

$$\text{带宽 (Mbps)} = \frac{\text{BDP (Bytes)}}{\text{RTT (ms)} \times 125}$$

<!-- $$\text{BDP (MB)} = \text{带宽 (Mbps)} \times \text{RTT (ms)} \div 8000$$ -->

::: info Example
Linux 默认 net.ipv4.tcp_rmem 上限常常只有 6 MB 左右, 假设 RTT 200ms, 可得单流最多跑到 240 Mbps, 不管你怎么调，单流都只有 240 Mbps。这时 -P 4~6 就能把 1 Gbps 填满。
:::

## netcat

```sh
nc -zv 192.168.1.10 22          # -z 只探测不传数据，-v 输出结果
nc -zvw 1 192.168.1.10 20-30    # 扫一段端口, -w 1 设置1s超时时间,避免卡住

nc -u -zv 8.8.8.8 53            # UDP 探测
```

::: tip 端口检测

- 排查监听地址是否正确,确定服务绑定的是 0.0.0.0 (所有IPV4网卡), 而不是 127.0.0.1 (本地网卡)

- 排查云服务商安全组是否放行对应端口, 是否被运营商防火墙屏蔽

:::

```sh
# 使用py或者nc在服务器临时监听 TCP 端口: 启动一个临时的 HTTP 服务监听 8080 端口
python3 -m http.server 8080
nc -lk 8080

# 客户端测试端口
nc -zv ${IP}$ 8080
```
