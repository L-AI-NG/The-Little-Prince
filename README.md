# 折页

折页的星空首页使用静态 HTML、CSS 和少量 JavaScript。仓库可通过 GitHub Pages 从根目录直接发布。

## 本地预览

用浏览器双击打开 `index.html`。点击或轻触中心星球上的玫瑰可以打开一封信。使用关闭按钮、Esc 或点击信纸外的星空可收起信纸。

点击地球会播放候鸟飞行和降落动画，然后进入 `earth.html`。小王子落在沙漠的地面上。按住画面左半或右半，或按住键盘左右方向键，小王子会沿该方向走，松开就停下。一直按住时，他会走过场景边缘并从相邻地点的另一侧继续前行。路线依次为沙漠、山峰、麦田、林间小径、玫瑰园和水井，两端有边界。麦田里可以点击尾巴呼唤狐狸。狐狸会在麦田和林间小径跟随，离开这两个场景后结束相伴。开启系统的减少动态效果设置后，地球入口会直接打开沙漠，地表行进使用静态角色姿势。

点击首页右上方带有地图册的星球，候鸟会带小王子飞过它的轨道，降落在正在编写地理书的老先生附近，再进入 `geographer.html` 的办公室。开启减少动态效果时，入口会直接打开办公室。书房取材于《小王子》第十五章里，老地理学家坐在桌前编写厚书的场景。

办公室里的地球仪可以拖动或用方向键旋转，并通过底部按钮放大。球面使用 Natural Earth II 的 WGS84 地形栅格，覆盖全球陆地与海底，并绘制经纬网、主要大洲和大洋地名。球面为自然地理视图，窗口下方另有自然资源部的世界地形标准地图原图。

厚书打开后显示《中国地势图》。可用工具栏缩放，用鼠标拖动或触屏滚动查看。纸艺样式应用在封皮和书页外框，地图内容与图面附注采用自然资源部原图。

后续可以在 `assets/geographer/map-points.js` 添加点位。地势图用 `{ x, y, label, href }`，其中 `x`、`y` 是相对于完整原图左上角的 0–1 坐标。地球仪用 `{ longitude, latitude, label, href }`，经纬度使用 WGS84 十进制度，东经和北纬为正。提供 `href` 时点位可跳转。两个点位列表目前为空。

地图来源：

- [中国地势图 GS(2016)1609号](https://bzdt.ch.mnr.gov.cn/standardmap/viewer?picId=65)
- [世界地形图 GS(2016)2937号](https://bzdt.ch.mnr.gov.cn/standardmap/viewer?picId=78)
- [Natural Earth II 地形数据](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/) · [公开使用条款](https://www.naturalearthdata.com/about/terms-of-use/)

## 首页文件

| 文件 | 职责 |
| --- | --- |
| `index.html` | 星球、玫瑰按钮和信纸的结构与文字 |
| `assets/space/sky.css` 和 `assets/space/sky.js` | 星空构图、星点和小星球动画 |
| `assets/space/b612-letter.css` 和 `assets/space/b612-letter.js` | 递信动画、信纸排版和开合交互 |
| `assets/space/flight.css` 和 `assets/space/flight.js` | 星球入口、复用的候鸟飞行动画和页面跳转 |
| `geographer.html` 和 `assets/geographer/` | 地理学家办公室、地表素材、球面地图和官方地图书页 |
| `earth.html`、`assets/earth/earth.css` 和 `assets/earth/earth.js` | 地点顺序、全屏构图和换场逻辑 |
| `assets/earth/earth-walker.js` | 小王子的位置、步态、转向和越过边缘 |
| `assets/earth/earth-fox.js` 和 `assets/earth/earth-fox.css` | 狐狸尾巴、跳出动画和跟随状态 |
| `assets/earth/poem/poems.js` 和 `imported-poems.js` | 逐朵玫瑰对应的标题、日期和逐段正文 |
| `assets/earth/poem/rose-poem.js`、`petal-ground.js` 和 `petal-lens.js` | 玫瑰入口、花瓣散落与拾取、掌心刻字和水晶球取景 |
| `assets/earth/ground.css` | 飞行降落点、地面位置以及场景裁切的锚点 |

纸艺插图、玫瑰信纸和 La Belle Aurore 手写字体子集存放在 `assets/space/`，目录内包含字体的 OFL 授权文件。信中的短句出自《小王子》第二十一章狐狸和小王子的对话。[英文译文](https://www.odaha.com/antoine-de-saint-exupery/maly-princ/the-little-prince)

其他外围星球目前用于构图。给星球添加航线时，在 `index.html` 中用 `data-flight` 指定航线，用 `data-landing` 指定降落图，并通过相对链接指向独立页面。地球路线由 `earth.html` 中的 `figure.landscape` 定义，按文档顺序排列。六张完整的横幅背景放在 `assets/earth/scenes/`，各场景的底部为可行走地面。飞行末段与地球首站共用 `assets/earth/scenes/desert.jpg`。

玫瑰园里有十一朵可各自点击的诗歌玫瑰。光标悬停可查看新导入的八首诗的标题。点击任意一朵，地面会出现该首诗的花瓣。每片对应一段，第一片还有标题和日期。

点地上的花瓣，小王子会走过去拾起。特写中的左右箭头可直接翻阅同一首诗的花瓣。点击右手时，手和球会一起放下，镜头拉近掌心，可直接阅读。点右侧原来手的位置，捏着水晶球的右手会回来。按住水晶球拖动，或聚焦球后使用方向键，可以查看花瓣不同位置。关闭特写后，花瓣回到地面。

每朵诗歌玫瑰在 `earth.html` 中用 `data-poem` 指向 `poems.js` 或 `imported-poems.js`，用 `data-image-x` 和 `data-image-y` 标记花在背景原图上的像素坐标。中文优先使用设备自带的行楷字体，其他设备使用项目内的马善政手写楷书字形子集。添加新诗时，更新字形子集以覆盖新增文字。

## 添加文章

1. 复制 `posts/first-static-blog.html`，使用简短的英文文件名。
2. 修改页面标题、分类、日期和正文。将 `<time>` 的 `datetime` 写成 `YYYY-MM-DD`。
3. 把新文章链接加到 `archives.html` 对应的年份下。
4. 在本地打开归档和新页面，确认导航和文章链接可以访问。

站名暂用「折页」。可以在各 HTML 页的标题中替换站名，并在 `about.html` 修改简介。归档、关于和文章页共用 `assets/style.css`。

## 发布到 GitHub Pages

1. 登录 GitHub，选择 **New repository**。仓库名可用 `laing-pages`，可见性选择 **Public**。创建空仓库即可。
2. 在空仓库页面点 **uploading an existing file**。已有文件的仓库使用 **Add file → Upload files**。
3. 打开本机的 `E:\CC\LAING\pages`，把文件夹内的所有文件和子目录拖到上传区，然后点 **Commit changes**。确认仓库根目录直接显示 `index.html`、`assets/`、`posts/` 和 `.nojekyll`。
4. 打开仓库的 **Settings → Pages**。在 **Build and deployment** 下把 **Source** 设为 **Deploy from a branch**，选择 `main` 和 `/(root)`，点击 **Save**。
5. 等部署成功后，从 **Settings → Pages** 点 **Visit site**。普通项目的地址形如 `https://你的用户名.github.io/laing-pages/`。在 **Actions** 中可查看部署状态。
6. 打开线上首页，检查两条候鸟航线、玫瑰诗歌、地球仪和官方地图。以后把更新提交到同一分支，GitHub Pages 会重新部署。

上传页若遗漏 `.nojekyll`，用 **Add file → Create new file** 在仓库根目录补建。GitHub 网页上传的单文件上限为 25 MiB，每批最多 100 个文件。当前发布目录的文件均符合限制。

[GitHub 网页上传文档](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [GitHub Pages 发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
