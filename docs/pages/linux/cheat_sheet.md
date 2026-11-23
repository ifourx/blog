# Cheat sheet

## How To

[How To Install Nginx on Ubuntu](https://www.digitalocean.com/community/tutorials/how-to-install-nginx-on-ubuntu-22-04)

## Run fast

```sh
time
htop btop
```

## Command

### IP

```sh
# -br, -brief 简洁输出基础信息
ip -br a

# 查看本机公网IPv6
curl -6 https://ipinfo.io/ip
```

### curl & wget

```sh
# -f：如果失败就返回错误码
# -s：不打印下载进度
# -S：显示错误信息
# -L 自动跟踪重定向。curl 默认不跟随重定向。
curl -fsSL https://get.docker.com -o get-docker.sh
curl -fsSL https://get.docker.com | sh

# wget适用于没有 curl 的系统（如最小安装的 Linux）
wget -qO- https://get.docker.com | sh
```

### 文件大小排序

```sh
du -sh * | sort -h
```

### 流

重定向

```sh
# 将标准输出（stdout）重定向到文件（覆盖）
echo "hello" > output.txt

# 将标准输出（stdout）重定向到文件（追加）
echo "world" >> output.txt

# 将标准错误（stderr）重定向到文件
ls foobar 2> errors.txt

# 将标准输出和标准错误同时重定向到同一个文件
ls foobar &> all_output.txt

# 从文件中重定向标准输入（stdin）
grep "pattern" < input.txt

# 通过重定向到 /dev/null 来丢弃输出
cmd > /dev/null 2>&1
cmd &> /dev/null
```

## 环境变量

定义的环境变量只会作用于当前shell, 使用export可以继承到当前shell的子程序中

## 端口检测

1. 排查监听地址是否正确,确定服务绑定的是 0.0.0.0 (所有网卡), 而不是 127.0.0.1 (本地网卡)

2. 排查云服务商安全组是否放行对应端口和服务, 是否被运营商防火墙屏蔽

```sh
# 防火墙是否放行端口
sudo ufw status | grep "xxx"

# 使用py或者nc在服务器临时监听 TCP 端口: 启动一个临时的 HTTP 服务监听 443 端口
sudo python3 -m http.server 443
sudo nc -lk 443

# 客户端测试端口
nc -zv IP 443

#TODO UDP
# UDP 协议；用 nc -zv 或常规 TCP 端口扫描工具测 UDP 端口时往往会显示不通或超时，属于正常现象，必须通过客户端实际连接或 UDP 抓包/探测来验证


```

## ss 命令

```sh
sudo ss -ntulp

-n, --numeric 不解析服务名, 直接显示ip和端口
-t, --tcp 仅显示 TCP sockets
-u, --udp 仅显示 UDP sockets
-l, --listening 仅显示监听(LISTEN)状态的sockets
-p, --processes 显示占用sockets的进程(需要有root权限)
```

## nc 命令

nc -zv 192.168.1.10 8080
-w, 设置超时时间
-z, zero mode, 仅扫描, 不发数据
-v, verbose

-u udp
-l listen?

UDP 探测（注意：nc 的 UDP "成功" 不可信,UDP 发出去就不管了，没人回你它也照样退出 0。）
nc -u host 443

UDP 的可达性验证必须靠“发一个应用层能回显的请求，等一个响应”

## Network tools

### traceroute MTR NextTrace

mtr -rwzc 100 107.148.246.3

-r --report 跑完后一次性打印结果
-w --report-wide 显示完整的主机名
-z --show-ips 同时显示ip地址
-c 100 --count 每个节点发送100个探测包, 默认只有10个

mtr -rwzc 100 114.229.132.185

## iperf3

默认行为: **tcp协议**, 10s, 单条流, 端口5201, 客户端发, 服务端收(所以默认测的是客户端"上行");
steam下载游戏就是多流模型(分块+多个CDN节点), 总的来说-p

-s / -c <host> 服务端 / 客户端
-p 5201 指定端口
-t 60 持续60s(默认10s)
-i 1 每1s打印一次中间结果
-P 4 并发4条流(默认1条)
-R 反向: 服务端发, 客户端收
--bidir 双向同时测
-u UDP模式(排查丢包和抖动)
-b 1G 限速, UDP下必须指定(默认只有 1 Mbit/s)
-4 / -6 强制IPv4/IPv6

```sh
# 服务端, 记得防火墙放行相应端口
iperf3 -s

# 客户端：测下行、1 条流、30 秒、每秒一行
iperf3 -Rc 179.255.100.100 -p 42173 -t 30
# 客户端: 上传(客户端 -> 服务器)
iperf3 -c 179.255.100.100 -p 42173 -t 30

```

UDP 丢包抖动? udp单流测质量

```sh
# 从小到大扫，找丢包开始抬头的拐点
iperf3 -c S -u -b 100M -t 20
iperf3 -c S -u -b 300M -t 20
iperf3 -c S -u -b 600M -t 20
# 大包/小包各跑一遍，分离"带宽瓶颈"和"pps 瓶颈"
iperf3 -c S -u -b 500M -l 1400 -t 20
iperf3 -c S -u -b 500M -l 200  -t 20
# 看接收端自己的统计，别只看客户端
iperf3 -c S -u -b 500M --get-server-output
```

点对点网络吞吐量/带宽测试工具
默认1条tcp流, -p 8 , todo: 这个数值无限大是不是能跑满带宽

```sh
iperf3 -c S -P 1  -t 30
iperf3 -c S -P 2  -t 30
iperf3 -c S -P 4  -t 30
iperf3 -c S -P 8  -t 30
iperf3 -c S -P 16 -t 30
```

## NAT

## DNS查询

排查问题用 `dig` | ~~`nslookup`~~, 日常简洁使用 `host`

```sh
dig example.com                  # A 记录
dig example.com AAAA             # IPv6
dig @1.1.1.1 example.com         # 指定 DNS 服务器

host example.com
```
