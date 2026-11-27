# nftables

```sh
# 看内核里实际生效的规则（最权威）
sudo nft list ruleset

# 先看配置文件内容，确认不会误放行/误拒绝
cat /etc/nftables.conf

# 再启用并立即启动
sudo systemctl enable --now nftables

# 验证
sudo systemctl status nftables
sudo nft list ruleset

# 改完配置后重新加载
sudo systemctl reload nftables
```

查看防火墙是否放行端口

规则持久化

十、给你的练习清单（按顺序做）
nft list ruleset，把输出逐行读懂，能指出哪个是 family、表、链、policy。
建一个 inet lab 表，放行 22 端口，用 nft list table inet lab 验证，然后删除。
创建一个命名集合，封掉两个 IP，再用 nft add element 增加一个，验证效果。
用 vmap 写一个“端口 → 动作”的映射表。
把第五节的完整配置写到 /etc/nftables.conf，用 nft -c -f 检查通过，再考虑加载。
开两个终端，用 nft monitor trace 跟踪一次 curl 的包，看它走了哪条规则。
