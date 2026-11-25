## ss 命令

```sh
sudo ss -ntulp

-n, --numeric 不解析服务名, 直接显示ip和端口
-t, --tcp 仅显示 TCP sockets
-u, --udp 仅显示 UDP sockets
-l, --listening 仅显示监听(LISTEN)状态的sockets
-p, --processes 显示占用sockets的进程(需要有root权限)
```
