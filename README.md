# 喻园食记 · 华中科技大学美食地图

在武汉主校区选一个食堂，查阅有出处的菜品评价，或换个地标比较距离。共 9 个地点、36 条餐点记录，含 7 条限时活动记录。应用离线可用，查看外部原文需要浏览器和网络。非官方课程作品，历史资料不代表当前供应。

## 快速体验

用现代浏览器打开 `HarmonyOS/entry/src/main/resources/rawfile/index.html`。试试组合搜索“韵酒 甜辣”，打开黑鸭饭，查看个人食评与资料日期。选择百惠园的咖喱虾扒饭，加入对比后在「我的食记」更换地标。收藏、个人星级和笔记保存在本机。数据来源、地图授权和位置核对见 [MAP.md](MAP.md)。

## 两端构建

保留 HarmonyOS 与 Android 的相对位置。共用页面放在鸿蒙 rawfile 目录中，安卓在打包时读取此目录。无账号、服务端和地图密钥依赖。

- 鸿蒙端用 DevEco Studio 打开 HarmonyOS，使用 HarmonyOS 6.0.1 SDK（API 21，兼容基线 API 12）。选择 entry 模块，构建 HAP。命令行可在该目录执行 `hvigorw --mode module -p module=entry@default -p product=default assembleHap --no-daemon`。连接真机时配置自己的调试签名。
- 安卓端可以用 Android Studio 打开 Android，使用本机 Gradle 8.9、AGP 8.7.3、JDK 17 和 SDK 35。未附包装器二进制。已验证的另一入口是在 Android 目录执行 `python build_apk.py`，需 Python 3.9+、JAVA_HOME 指向 JDK 17 或 21、ANDROID_HOME 指向含 Platform 35 和 Build Tools 35.0.1 的 SDK。也可分别用 ANDROID_JAR 和 BUILD_TOOLS 指定 android.jar 与构建工具目录。产物为 build/offline/Yuyuan-debug.apk。自动创建的本地调试密钥不用于发布。

## 测试

在包含 tests 的目录运行 `node --test tests/food.test.cjs`。可选的浏览器交互测试用 `node tests/ui.test.cjs`，需可解析的 Playwright 和桌面 Chrome。实测环境为 Node 24。使用现代系统 WebView。移动视口回归不覆盖设备端外部浏览器、系统返回键和进程重启。

