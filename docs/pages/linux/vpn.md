# 2s-ui 面板

使用 [2s-ui 面板](https://github.com/shenaba/2s-ui)

## issue

### 使用 hyteria2 协议配置端口跳跃不生效 [2s-ui#324](https://github.com/shenaba/2s-ui/issues/324)

- 是否放行了udp端口段

- 确认默认网卡并转发UDP条约端口到指定端口

```sh
# 确认默认路由网卡
ip route show default

# 查看端口转发
iptables -t nat -L PREROUTING -n -v

# 如果没有, 则添加NAT转发
# 替换eth0为实际网卡名
# 替换 20000:30000 为实际端口段
# 替换 33745 为实际重定向的端口
iptables -t nat -A PREROUTING -i eth0 -p udp --dport 20000:30000 -j REDIRECT --to-ports 33745

# 删除nat规则
iptables -t nat -L PREROUTING -n -v --line-numbers
iptables -t nat -D PREROUTING ${line-numbers}
```

## Rules

### shadowrocket 分流规则

[国内外划分](https://github.com/Johnshall/Shadowrocket-ADBlock-Rules-Forever#%E5%9B%BD%E5%86%85%E5%A4%96%E5%88%92%E5%88%86)

[国内外划分 + 去除广告](https://github.com/Johnshall/Shadowrocket-ADBlock-Rules-Forever#%E5%9B%BD%E5%86%85%E5%A4%96%E5%88%92%E5%88%86--%E5%B9%BF%E5%91%8A)

### clash 分流规则

[clash规则](https://testingcf.jsdelivr.net/gh/ifourx/rules@main/clash.yaml)

### 网速影响

- 上千行的代理规则，会对上网速度产生影响吗？

  > 我之前也认为这是一个每次网络数据包经过都会执行一次的规则文件，逐行匹配规则，所以需要尽可能精简。但后来和 SR 作者交流后发现这是一个误区，SR 在每次加载规则时都会生成一棵搜索树，可以理解为对主机名从后往前的有限状态机 DFA，并不是逐行匹配，并且对每次的匹配结果还有个哈希缓存。
  >
  > 换句话说，2000 行的规则和 50 行的规则在 SR 中均为同一量级的时间复杂度 O(1)。

- 无法正常跳转 Safari 对 google.cn 的请求
  > 轻击配置 -> 轻击本地文件中正在使用的规则文件后的ℹ️ -> HTTPS 解密 -> 将右上角开关启动 -> 安装证书 -> 允许 -> 打开系统设置 -> 已下载描述文件 -> 安装 -> 输入密码 -> 安装 -> 通用 -> 关于本机 -> 证书信任设置 -> 对刚刚安装的根证书完全信任 即可正常跳转。
