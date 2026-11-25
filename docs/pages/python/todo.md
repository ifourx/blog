# TODO

## UV

pip不支持完善的项目虚拟环境管理和严格的依赖锁定, 使用uv管理python版本和虚拟环境.

`uvx` 是 `uv tool run` 的简写. 它会直接在后台临时下载并运行, 用完即走, 不会在你的项目里留下任何环境配置.

see more: [An extremely fast Python package and project manager](https://docs.astral.sh/uv/)

```sh
# installation
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### Python version

```sh
# View available Python versions.
uv python list

# Install Python versions.
uv python install 3.16

# Pin the current project to use a specific Python version.
uv python pin 3.16

# Uninstall a Python version.
uv python uninstall 3.16
```

### Projects

```sh
# Create a new Python project.
uv init

# Run a command in the project environment.
uv run hello.py

# Add a dependency to the project.
uv add

# Remove a dependency from the project.
uv remove

# Sync the project's dependencies with the environment.
uv sync

# 手动进入虚拟环境
source myvenv/bin/activate

# 退出
deactivate
```

## tips

### f-string

使用现代化的`f`格式化字符串字面量, 不要使用古老的 `.format()`或者`+`拼接

```py
name = "张三"
age = 18

# 使用 f-string
# 输出：你好，我叫 张三，今年 18 岁。
print(f"你好，我叫 {name}，今年 {age} 岁。")

# 传统的做法（麻烦且容易漏掉空格或加号）
print("你好，我叫 " + name + "，今年 " + str(age) + " 岁。")
print("你好，我叫 {}，今年 {} 岁。".format(name, age))
```

不仅能放变量, 还可以在`{}`中运行表达式

```py
user_name = "tony"

# 输出：大写名字: TONY
print(f"大写名字: {user_name.upper()}")
```

用于debug, 同时打印变量名字和它的值

```py
x = 10
y = 20

# 输出：x=10, y=20
print(f"{x=}, {y=}")
```
