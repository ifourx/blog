# cheat sheet

## Installation

官方文档: [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

> [!tip]
> 授权非 root 用户使用 docker 命令 [Manage Docker as a non-root user](https://docs.docker.com/engine/install/linux-postinstall/)

### Docker daemon代理

> Docker daemon (dockerd) 进程是由 systemd 管理，普通的 `export http_proxy` 对它不起作用。此代理只会影响dockerd拉取镜像(docker pull), 连接registry等操作.

```sh
sudo tee /etc/docker/daemon.json >/dev/null <<EOF
{
  "proxies": {
    "http-proxy": "http://192.168.50.125:7890",
    "https-proxy": "http://192.168.50.125:7890",
    "no-proxy": "localhost,127.0.0.1,::1,127.0.0.0/8,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.internal,.local"
  }
}
EOF

# 验证config, 正确返回 "configuration OK"
sudo dockerd --validate --config-file=/etc/docker/daemon.json

# 重启docker
sudo systemctl daemon-reload
sudo systemctl restart docker
sudo systemctl status docker

# 验证
docker run --rm alpine sh -c 'env | grep -i _proxy'
docker info | grep -i proxy
```

### Docker CLI 代理

编辑`~/.docker/config.json`文件, 当 CLI 发起容器 build、run、create 操作时，CLI 会自动注入这些环境变量到容器内部.

::: tip

1. Clash需要开启允许局域网模式(allow lan mode)

2. 如果是虚拟机下, IP需要替换为有clash客户端运行的主机的IP(比如windows的IP).

3. 如果是wsl下, 且配置了`networkingMode=mirrored`, wsl下的clash代理的监听地址也可以是`127.0.0.1`, 再如果container使用的是 `--net=host`, 那 Docker CLI 代理监听地址也可以用 `127.0.0.1:7890`

:::

```json
{
  "proxies": {
    "default": {
      "httpProxy": "http://192.168.50.125:7890",
      "httpsProxy": "http://192.168.50.125:7890",
      "noProxy": "localhost,127.0.0.1,::1,127.0.0.0/8,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.internal,.local"
    }
  }
}
```

### shell环境变量

> no_proxy的优先级最高, 如果命中, 直接跳过

```sh
export https_proxy=http://192.168.50.125:7890 \
       http_proxy=http://192.168.50.125:7890 \
       all_proxy=http://192.168.50.125:7890 \
       no_proxy=localhost,127.0.0.1,::1
```

验证

```sh
docker run --rm -d --name demo -p 18080:80 nginx:alpine

# 返回 HTTP/1.1 200 OK
curl -sI http://127.0.0.1:18080 | head -1

docker rm -f demo
```

## Dockerfile

[Dockerfile reference](https://docs.docker.com/reference/dockerfile/)

> [!TIP]
>
> 1. 使用多阶段的方式构建镜像。
> 2. 测试阶段建议使用多个 RUN，这样构建效率高点，测试完成后再把多个 run 命令合并。

> [!IMPORTANT]
>
> 镜像缓存问题。比如 git clone 最新代码时需要在 build 阶段加上 `--no-cache` 参数，不然不会重新 clone 代码(因为你的仓库名字是一样的，构建时 docker 认为这一层没变化，不会重新构建)

## 镜像保存与加载

保存

```sh
docker save <image_id> | gzip > myimage_latest.tar.gz
```

加载

```sh
docker load < myimage_latest.tar.gz
```

## 后台运行

不执行 container 中的 CMD 或 entrypoint,直接进入 container

没有 `sleep infinity` 用 `tail -f /dev/null`

```sh
docker run -d --name debian debian:stable /bin/sh -c "sleep infinity"

```

替代镜像中的 entrypoint 命令，并让镜像以守护态运行

```sh
docker run -d --name snell --entrypoint /bin/sh snelltest:1.0.0 -c "sleep infinity"

```

## CMD & ENTRYPOINT

使用 `exec form` 不要使用 `shell form`

```dockerfile
ENTRYPOINT ["/bin/bash", "-c", "echo hello"]
CMD ["sh", "-c", "echo $HOME"]
```

```dockerfile
ENTRYPOINT ["bin/rpc_server"]
CMD [ "--address=:14700" ]
```

## docker compose

```sh
docker compose up -d # 创建并后台启动
docker compose up -d --build  # 先重建镜像再启动
docker compose up -d --force-recreate # 强制重建容器（配置没变也重建）

docker compose ps # 当前项目

# 校验
docker compose config -q # 只检查语法, 出错返回非0
docker compose config  # 校验/查看合并后的配置
docker compose ls -a   # 列出所有项目

# 停/启/重启（保留容器）
docker compose stop / start / restart
# 停止并删除容器, 网络, 数据卷, 和镜像
docker compose down --rmi all

# 查看日志
docker compose logs -f --tail=50
```

## Troubleshooting

### devcontainer proxy

VSCode 在启动 devcontainer 时会把当前 shell 的环境变量传递给容器, 但在container内部, `127.0.0.1`指向容器本身

编辑`devcontainer.json`文件, 配置所有请求不走代理

```json
{
  "remoteEnv": {
    "NO_PROXY": "*"
  }
}
```

或者使用`--net=host`模式

```json
{
  "runArgs": ["--net=host"]
}
```
