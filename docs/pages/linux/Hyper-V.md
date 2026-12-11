# Hyper-V

see more: [Hyper-V documentation](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/)

## issue

### Linux ISO

VM boot summary返回"The signed image's hash is not allowed(DB)"

原因: 光盘或者ISO里的引导程序被UEFI安全启动(Boot)拒绝了---它的签名不在允许数据库里

解决办法: 关掉虚拟机 → Hyper-V 管理器 → 右键 VM → 设置 → 安全 → 取消勾选 “启用安全启动” → 确定；

### 使用宿主机windows上的clash代理

- **外部网络**

  如果是外部网络, 虚拟机和windows能直接互通, 所以直接在windows上通过`ipconfig`获取windows的`${IP}`就行.

- **内部网络(default switch)**
  1.  clash party客户端中打开内核设置中的"允许局域网连接"

  2.  虚拟机下执行 `ip route` 获取路由信息中的宿主机上的虚拟网卡的`${IP}`

      > 这个虚拟网卡的作用就是让宿主机windows能够和虚拟机互相通信

  3.  导入环境变量, 也可写入文件持久化.  
      `export https_proxy=http://${IP}$:7890 http_proxy=http://${IP}$:7890 all_proxy=http://${IP}$:7890`

  4.  测试: curl -I google.com
