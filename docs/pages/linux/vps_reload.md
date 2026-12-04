# Ubuntu 安全指北

Operating System: Ubuntu 26.04.1 LTS

## General

```sh
# root用户执行
apt update && apt upgrade && apt autoremove -y

# 设置时区
timedatectl set-timezone Asia/Shanghai
```

## sshd

### 创建非 root 用户

1. 创建其他用户如: `ifox`，最好不要使用以下会被扫描命中的名字：`admin`,`test`,`testuser1`, `foobar`等;
2. 赋予 `ifox` 用户免密使用 `sudo` 命令

```sh
# adduser 比 useradd 命令更加友好
# 使用 `deluser ifox` 删除创建的 `ifox` 用户
adduser ifox

# 更改默认编辑器为 vim
update-alternatives --config editor

# 设置用户ifox免密使用sudo命令.
# 特别注意：可以使用visudo命令追加到文件中的最后一行。
# 因为变量读取是从上往下，避免被sudo组的权限覆盖。
visudo
# ifox	ALL=(ALL:ALL) NOPASSWD:ALL
```

###

### sshd_config

::: warning sshd_config
Unless noted otherwise, for each keyword, the **first obtained value** will be used.

每个keyword, 先出现的被读进内存, 第一个取值生效, 所以后面的同名keyword没用.
:::

`vim /etc/ssh/sshd_config.d/00-my_sshd_config.conf`

- 变更ssh端口
- 服务器保活

```sh
# 变更ssh端口
Port 998

# 服务器每 60 秒发一次心跳(保活)
ClientAliveInterval 60
```

- **密钥免密登录**

对刚才创建的用户`ifox`配置免密登录, see more: [vps-免密登录](ssh.md#vps-免密登录)

`vim /etc/ssh/sshd_config.d/00-my_sshd_config.conf`

- 设置只允许使用密钥来登录
- 禁止 root 用户登录

```sh
# 禁止密码验证登录。
# 如果启用(yes)的话,公钥认证登录就没有意义了，需要取消注释修改为 no
PasswordAuthentication no
# PubkeyAuthentication yes # 默认就是yes, 允许使用公钥认证登录

# 禁用root账户登录，非必要;
# 这里只是禁止root用户登录,vps上还是可以使用root用户执行命令
PermitRootLogin no
```

验证

```sh
# 语法检查
sshd -t

# 重载配置并重启服务
systemctl daemon-reload
systemctl restart ssh.socket

# 查看端口变更是否生效
systemctl status ssh.socket
```

## nftables

::: danger
配置文件`/etc/nftables.conf`中需要**放行ssh端口**后再启用nftables, 不然会连不上服务器
:::

see more: [notebook/nftables.md](notebook/nftables.md)

## TCP 拥塞控制算法

```sh
# 查看当前可用的 TCP 拥塞控制算法
sysctl net.ipv4.tcp_available_congestion_control

# 查看当前 TCP 使用的算法
sysctl net.ipv4.tcp_congestion_control

# 查看是否已加载 BBR 模块
lsmod | grep bbr
```

### 永久开启 BBR

```sh
# 切换到root用户执行
wget --no-check-certificate \
-O /opt/bbr.sh https://github.com/teddysun/across/raw/master/bbr.sh

chmod 755 /opt/bbr.sh

/opt/bbr.sh
```

## vim设置

`vim ~/.vimrc`

```vim
set nu " 显示行号
set hlsearch " 开启高亮搜索
set incsearch " 边输入边增量匹配
```
