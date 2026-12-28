# HentaiPark 第三方源

给 [HentaiPark（twobirdsfly/Hentai-Park）](https://github.com/twobirdsfly/Hentai-Park) 用的第三方站点插件仓库。插件按官方插件协议编写，安装方式和官方源一样：在应用里粘贴一个 HTTPS 地址。

## 下载与安装

先安装 [HentaiPark](https://github.com/twobirdsfly/Hentai-Park/releases/latest)，然后复制下面地址，粘贴到「添加站点」里即可：

```text
https://raw.githubusercontent.com/sucipnoto5-bit/hentaipark-thirdparty/sources/index.json
```

1. 打开 HentaiPark，进入「我的 → 站点」，点右上角「+」。
2. 点「粘贴」，再点「预览」。
3. 在「选择要安装的站点」里全选，点「安装站点」，按提示确认。

![HentaiPark 的「添加站点」界面](docs/add-site.png)

- 官方源内置 102 个站点，本仓库提供另外 417 个，key 零重合，安装后与官方站点并存。

## 支持的站点

共 417 个站点，按官方分类归组。验证覆盖列表、第二页、搜索、详情、封面解码、章节图片、小说正文或视频媒体；受 Cloudflare 验证、地区限制或原站下线的站点，插件按原站回放或浏览器模式处理。

## 站点测评

417 个站点全部在同一出口下实测：当前代理节点是美国 Linode（弗利蒙特），没有切换过其他地区。每站取一次首页完整耗时，连接失败时重试一次，记录 TLS 握手 + 首字节 + 传输。换出口后绝对数值会变，站点之间的相对快慢基本稳定。

**怎么读这张表**

- **内容**：站点提供什么，一句话概括。
- **国家/地区**：内容归属，不是服务器所在地。大部分站点服务器在美国，但内容归属是另一回事。
- **流量排名**：来自 Majestic 百万域名榜的全球排名，可当作站点实际曝光量的代理指标。「—」表示不在百万名以内，属于小众站。
- **打开耗时**：这次实测的单次完整耗时。美国出口下链路本身约 0.9～2 秒，剩下是站点自己的处理时间；超过 9 秒的多是站点服务器慢或图片托管在外站，不是插件的问题。
- **推荐**：以实测速度为主，有流量排名的加分。S 是又快又有量的，A 是主力可用，B 一般，C 偏慢，D 是本次很慢或打不开的。

**等级分布**：S 21 个、A 220 个、B 77 个、C 61 个、D 38 个。

**内容归属分布**：欧美 298 个、日本/亚洲 56 个、中国 35 个、巴西/葡语 21 个、非洲 4 个、阿拉伯 3 个。

**按需求选站**

- 日本 / 亚洲：`javfree`、`tokyomotion`、`kissjav`、`japanwhores`、`bigtitstokyo`、`asmrone`（同人音声）。
- 二次元 / 本子：`multporn`、`hentaiera`、`e621`、`hentai4free`、`azporncomics`。
- 中文内容：`acgyxjvip`（Galgame 网盘下载）、`javhdtv`（中文字幕 AV）、`alicesw`（中文小说）。
- 欧美主流：`3movs`、`xozilla`、`pornhat`、`bemyhole`、`sunporno`。
- 图集写真：`nudostar`、`eroticbeauties`、`cosfuck`、`40somethingxxx`。
- 男同：`gayhub`、`gayvids`、`duckgay`、`gaybf`。
- 跨性别：`bemyhole`、`bitchwithdick`、`xshemaletv`、`shemale6`。
- 巴西 / 葡语：`adultovip`、`telaerotica`、`famosasnuas`、`papoquente`。

**关于「哪个国家的网络更快」**

这次只测了美国出口，所以只能给美国出口下的结论：服务器在美国的站点多数 2～4 秒打开，是当前节点最顺的。日本、新加坡、荷兰、巴西那几个站的服务器在本地，理论上用对应地区出口会更快，但没有实测，这里不下结论。要判定每个站点的最优出口，得按地区分别测，目前没有做。

下面的表按分类分组。

### 成人视频（adult，121 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `1boyz` | 1Boyz | 男同成人视频 | 欧美 | 2455 ms | — | A | 最新、搜索、MP4 |
| `3movs` | 3Movs | 欧美色情明星视频 | 欧美 | 6120 ms | #217,605 | C | 最新、搜索、MP4 |
| `ahme` | AhMe | 综合成人视频站 | 欧美 | 5476 ms | #499,734 | B | 最新、搜索、MP4 |
| `ai2048` | 2048AI | 中文成人视频站 | 中国 | 2546 ms | — | A | 最新/分类、搜索、整套原图、MP4/HLS |
| `allmatureporn` | AllMaturePorn | 熟女与 MILF 视频 | 欧美 | 3441 ms | — | A | 最新、搜索、MP4 |
| `analegg` | AnalEgg | 肛交主题成人视频 | 欧美 | 4874 ms | — | B | 最新、搜索、MP4 |
| `arabxn` | Arabxn | 阿拉伯语成人视频 | 阿拉伯 | 3290 ms | — | A | 最新、搜索、MP4 |
| `asianporn` | Asianporn | 亚洲成人视频 | 亚洲 | 2891 ms | — | A | 最新、搜索、MP4 |
| `badnews` | Bad.news | 中文成人视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `beachvoyeurclipscom` | Beach Voyeur Clips | 英文成人视频站 | 欧美 | 6482 ms | — | C | 最新/分类、搜索、MP4/HLS |
| `bemyhole` | BeMyHole | 跨性别与黑人成人视频 | 欧美 | 3660 ms | #405,421 | S | 最新、搜索、MP4 |
| `bigassporn` | Bigassporn | 丰臀主题成人视频 | 欧美 | 3644 ms | — | A | 最新、搜索、MP4 |
| `bigtitstokyo` | BigTitsTokyo | 日本巨乳视频 | 日本 | 3733 ms | #978,946 | A | 最新、搜索、MP4 |
| `bilifun` | Bili影院 | 中文成人视频站 | 中国 | 4371 ms | — | A | 最新、搜索、MP4/HLS |
| `bitchwithdick` | Bitchwithdick | 跨性别成人视频 | 欧美 | 5344 ms | — | B | 最新、搜索、MP4 |
| `blackporn24` | Blackporn24 | 黑人成人视频 | 欧美 | 3999 ms | — | A | 最新、搜索、MP4 |
| `blowjobspro` | Blowjobs.pro | 口交主题成人视频 | 欧美 | 3330 ms | #881,413 | A | 最新、搜索、MP4 |
| `bootyexpo` | Bootyexpo | 丰臀成人视频 | 欧美 | 5468 ms | — | B | 最新、搜索、MP4 |
| `bukkake` | Bukkake | 颜射主题成人视频 | 欧美 | 4136 ms | — | A | 最新、搜索、MP4 |
| `camstank` | Camstank | 直播摄像头成人视频 | 欧美 | 6402 ms | — | C | 最新、搜索、MP4 |
| `celebsroulette` | Celebsroulette | 名人裸戏视频 | 欧美 | 2723 ms | #671,208 | S | 最新、搜索、MP4 |
| `cockspy` | CockSpy | 偷拍男性视频 | 欧美 | 2752 ms | — | A | 最新、搜索、MP4 |
| `cosfuck` | Cosfuck | Cosplay 成人视频 | 欧美 | 3765 ms | — | A | 最新、搜索、MP4 |
| `cospie` | Cospie | 亚洲 Coser 与素人视频 | 亚洲 | 1894 ms | — | S | 最新/分类、搜索、MP4/HLS |
| `darkway` | DarkWay | 恶搞与成人视频合集 | 欧美 | 2680 ms | — | A | 最新、搜索、MP4 |
| `diaper` | Diaper | 尿布恋物视频 | 欧美 | 4055 ms | — | A | 最新、搜索、MP4 |
| `ebony8` | Ebony8 | 黑人成人视频 | 欧美 | 6088 ms | — | C | 最新、搜索、MP4 |
| `empflix` | EMPFlix | 综合成人视频 | 欧美 | 3342 ms | #222,108 | S | 精选、最新、最高评分、搜索、多清晰度 MP4 |
| `eropornx` | Eropornx | 综合成人视频 | 欧美 | 5955 ms | — | B | 最新、搜索、MP4 |
| `faapy` | Faapy | 高清成人视频 | 欧美 | 4041 ms | — | A | 最新、搜索、MP4 |
| `fapgoat` | FapGoat | 高清成人视频与明星 | 欧美 | 3135 ms | — | A | 最新、搜索、MP4 |
| `faplex` | Faplex | 恋物成人视频 | 欧美 | 4874 ms | — | B | 最新、搜索、MP4 |
| `faptap` | Faptap | 互动成人视频与脚本 | 欧美 | 1028 ms | — | A | 最新、搜索、MP4 + HLS |
| `femdomvc` | FemdomVC | 女性主导成人视频 | 欧美 | 2743 ms | #827,741 | S | 最新、搜索、MP4 |
| `freeporn8` | FreePorn8 | 综合成人视频 | 欧美 | 6683 ms | — | C | 最新、搜索、MP4 |
| `gayhub` | GayHub | 男同成人视频 | 欧美 | 5530 ms | — | B | 最新、搜索、MP4 |
| `gayvids` | Gayvids | 男同成人视频 | 欧美 | 6591 ms | — | C | 最新、搜索、MP4 |
| `gayxo` | Gayxo | 男同成人视频 | 欧美 | 5379 ms | — | B | 最新、搜索、MP4 |
| `giantess` | Giantess | 女巨人恋物视频 | 欧美 | 3818 ms | — | A | 最新、搜索、MP4 |
| `hardcoreville` | Hardcoreville | 硬核成人视频 | 欧美 | 9282 ms | — | D | 最新、搜索、MP4 |
| `hardsexvids` | HardSexVids | 欧美硬核成人视频 | 欧美 | 3002 ms | — | A | 最新、搜索、MP4 |
| `hentaimoon` | HentaiMoon | 成人动漫视频 | 日本 | 4841 ms | #661,618 | B | 最新、搜索、MP4 |
| `hornyfap` | Hornyfap | 裸体内容合集 | 欧美 | 4465 ms | — | A | 最新、搜索、MP4 |
| `hornysharks` | HornySharks | OnlyFans 泄露视频 | 欧美 | 5598 ms | — | B | 最新、搜索、MP4 |
| `hypnosis` | Hypnosis | 催眠题材成人视频 | 欧美 | 4445 ms | — | A | 最新、搜索、MP4 |
| `japanwhores` | JapanWhores | 日本成人视频 | 日本 | 3899 ms | #499,495 | S | 最新、搜索、MP4 |
| `javbangers` | JavBangers | 日本 JAV 视频 | 日本 | 4071 ms | #807,292 | A | 最新、搜索、MP4 |
| `javsiri` | Javsiri | 日本 JAV 视频 | 日本 | 3500 ms | — | A | 最新、搜索、MP4 |
| `justporn` | JustPorn | 综合成人视频 | 欧美 | 8533 ms | #631,529 | C | 最新、搜索、MP4 |
| `lesbian8` | Lesbian8 | 女同成人视频 | 欧美 | 5650 ms | — | B | 最新、搜索、MP4 |
| `lesbianporn8` | LesbianPorn8 | 女同成人视频 | 欧美 | 4517 ms | — | B | 最新、搜索、MP4 |
| `lipovonche` | Lipovonche | 偷拍成人视频 | 欧美 | 3524 ms | — | A | 最新、搜索、MP4 |
| `mc155api` | 155资源 | 中文成人视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `mc91md` | 91麻豆 | 中文成人视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `mcdadizy1` | 大地资源 | 中文成人视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `mclajiaozy` | 辣椒资源 | 中文成人视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `milfporn8` | MilfPorn8 | MILF 成人视频 | 欧美 | 3299 ms | — | A | 最新、搜索、MP4 |
| `milkgay` | MilkGay | 男同素人视频 | 欧美 | 3155 ms | — | A | 最新、搜索、MP4 |
| `modporn` | Modporn | 综合成人视频 | 欧美 | 2630 ms | #875,105 | S | 最新、搜索、MP4 |
| `momslust` | Momslust | 熟女与 MILF 视频 | 欧美 | 7704 ms | — | C | 最新、搜索、MP4 |
| `myporntape` | Myporntape | 素人自拍视频 | 欧美 | 2915 ms | — | A | 最新、搜索、MP4 |
| `mzansipornvideos` | Mzansipornvideos | 南非黑人成人视频 | 南非 | 3888 ms | — | A | 最新、搜索、MP4 |
| `notfans` | Notfans | OnlyFans 泄露视频 | 欧美 | 3459 ms | — | A | 最新、搜索、MP4 |
| `nudecelebgifs` | Nudecelebgifs | 名人裸戏 GIF | 欧美 | 3453 ms | — | A | 最新、搜索、MP4 |
| `pervertslut` | Pervertslut | 综合成人视频 | 欧美 | 5109 ms | — | B | 最新、搜索、MP4 |
| `pmvhaven` | PMVHaven | PMV 音乐剪辑视频 | 欧美 | 3287 ms | #743,366 | A | 最新、搜索、MP4 |
| `porn2all` | Porn2All | 综合成人视频 | 欧美 | 3473 ms | #908,789 | A | 最新、搜索、MP4 |
| `porn4fans` | Porn4Fans | OnlyFans 视频 | 欧美 | 9191 ms | #844,235 | D | 最新、搜索、MP4 |
| `pornbado` | Pornbado | 非洲成人视频 | 非洲 | 4142 ms | — | A | 最新、搜索、MP4 |
| `pornbrits` | PornBrits | 英国成人视频 | 英国 | 3562 ms | — | A | 最新、搜索、MP4 |
| `pornddcom` | PornDD | 英文成人视频站 | 欧美 | 4366 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `porneff` | Porneff | 高清成人视频 | 欧美 | 4987 ms | — | B | 最新、搜索、MP4 |
| `pornekip` | PornEkip | 素人与创作者视频 | 欧美 | 5916 ms | — | B | 最新、搜索、MP4 |
| `pornhat` | PornHat | 高清成人视频 | 欧美 | 4586 ms | #299,120 | B | 最新/热门/趋势、搜索、HLS 多清晰度 |
| `porno24` | Porno24 | 德国素人成人视频 | 德国 | 4249 ms | — | A | 最新、搜索、MP4 |
| `porntncom` | PornTN | 英文成人视频站 | 欧美 | 4360 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `porntv` | PornTV | 英文成人视频站 | 欧美 | — | — | D | 最新/分类、搜索、MP4/HLS |
| `pornxpert` | Pornxpert | 高清成人视频 | 欧美 | 4413 ms | — | A | 最新、搜索、MP4 |
| `preggo` | Preggo | 孕妇成人视频 | 欧美 | 5108 ms | — | B | 最新、搜索、MP4 |
| `punishbang` | PunishBang | BDSM 惩罚主题视频 | 欧美 | 3924 ms | #592,678 | A | 最新、搜索、MP4 |
| `realdeepfakes` | Realdeepfakes | Deepfake 成人视频 | 欧美 | 25004 ms | — | D | 最新、搜索、MP4 |
| `rudeguyz` | RudeGuyz | 男同成人视频 | 欧美 | 2986 ms | — | A | 最新、搜索、MP4 |
| `ruleporn` | RulePorn | 综合成人视频 | 欧美 | 3907 ms | #728,828 | A | 最新、搜索、MP4 |
| `sexnyk` | Sexnyk | 阿拉伯语成人视频 | 阿拉伯 | 5148 ms | — | B | 最新、搜索、MP4 |
| `shareanynudes` | ShareAnyNudes | 裸体内容合集 | 欧美 | 3412 ms | #761,963 | A | 最新、搜索、MP4 |
| `sheeshfanscom` | SheeshFans | 英文成人视频站 | 欧美 | 5422 ms | — | B | 最新/分类、搜索、MP4/HLS |
| `shemale6` | Shemale6 | 跨性别 OnlyFans 视频 | 欧美 | 4194 ms | — | A | 最新、搜索、MP4 |
| `shooshtimecom` | Shoosh | 英文成人视频站 | 欧美 | 3971 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `spanked` | Spanked | 打屁股恋物视频 | 欧美 | 4194 ms | — | A | 最新、搜索、MP4 |
| `stepsonporncom` | Stepson Porn | 英文成人视频站 | 欧美 | 8917 ms | — | C | 最新/分类、搜索、MP4/HLS |
| `stouteschatten` | StouteSchatten | 荷兰成人视频 | 荷兰 | 2935 ms | — | A | 最新、搜索、MP4 |
| `sunporno` | SunPorno | 综合成人视频 | 巴西 | 2841 ms | #161,372 | S | 最新、搜索、MP4 |
| `taboopornto` | TabooPorn | 禁忌题材成人视频 | 欧美 | 3301 ms | — | A | 最新、搜索、MP4 |
| `teenager365` | Teenager365 | 少女成人视频 | 欧美 | 3641 ms | #844,255 | A | 最新、搜索、MP4 |
| `teenporn24` | TeenPorn24 | 少女成人视频 | 欧美 | 5189 ms | — | B | 最新、搜索、MP4 |
| `thematureporn` | Thematureporn | 熟女成人视频 | 欧美 | 3412 ms | — | A | 最新、搜索、MP4 |
| `thepornarea` | ThePornArea | 摄像头成人视频 | 欧美 | 4652 ms | #925,539 | B | 最新、搜索、MP4 |
| `theyarehuge` | TheyAreHuge | 欧美巨乳视频 | 欧美 | 4603 ms | #223,144 | B | 最新、搜索、MP4 |
| `thothubvip` | Thothub | 英文成人视频站 | 欧美 | 3643 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `tickle` | Tickle | 挠痒恋物视频 | 欧美 | 6312 ms | — | C | 最新、搜索、MP4 |
| `tnaflix` | TNAFlix | 综合成人视频 | 欧美 | 3374 ms | #61,788 | S | 精选、最新、最高评分、搜索、多清晰度 MP4 |
| `tokyomotion` | Tokyo Motion | 日本素人视频 | 日本 | 2981 ms | #336,161 | S | 最新、搜索、双清晰度 MP4 |
| `trash` | Trash | 排泄恋物视频 | 欧美 | 4746 ms | — | B | 最新、搜索、MP4 |
| `viralxxxporncom` | ViralXXXPorn | 英文成人视频站 | 欧美 | 5296 ms | — | B | 最新/分类、搜索、MP4/HLS |
| `watchporn` | WatchPorn | MILF 与家庭题材视频 | 欧美 | 5381 ms | #986,690 | B | 最新、搜索、MP4 |
| `whoreshub` | Whoreshub | 高清成人视频 | 欧美 | 5222 ms | #522,272 | B | 最新、搜索、MP4 |
| `wwwxtvporncom` | XTVPorn | 英文成人视频站 | 欧美 | 7211 ms | — | C | 最新/分类、搜索、MP4/HLS |
| `x134` | 134X | 中文成人视频站 | 中国 | 2984 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `xbondage` | Xbondage | 捆绑恋物视频 | 欧美 | 4417 ms | — | A | 最新、搜索、MP4 |
| `xfights` | Xfights | 摔跤与性爱视频 | 欧美 | 3903 ms | — | A | 最新、搜索、MP4 |
| `xnxx` | XNXX | 综合成人视频 | 欧美 | 2025 ms | #13,321 | S | 月度最佳、最多观看、搜索、多清晰度 MP4 |
| `xozilla` | Xozilla | 高清成人视频 | 欧美 | 4743 ms | #430,935 | B | 最新、搜索、MP4 |
| `xpeecom` | Xpee | 英文成人视频站 | 欧美 | 2887 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `xshemaletv` | xShemale | 跨性别成人视频 | 欧美 | 3943 ms | — | A | 最新、搜索、MP4 |
| `xstream` | Xstream | OnlyFans 与素人视频 | 欧美 | 4237 ms | — | A | 最新、搜索、MP4 |
| `xxbrits` | XXBrits | 英国成人视频 | 英国 | 4320 ms | #463,334 | S | 最新、搜索、MP4 |
| `xxthots` | Xxthots | OnlyFans 泄露视频 | 欧美 | 3684 ms | — | A | 最新、搜索、MP4 |
| `yespornvip` | Yesporn | 综合成人视频 | 欧美 | 3480 ms | #606,052 | A | 最新、搜索、MP4 |
| `yesvids` | Yesvids | 综合成人视频 | 欧美 | 4159 ms | — | A | 最新、搜索、MP4 |
| `yourporndump` | Yourporndump | 素人自拍视频 | 欧美 | 7157 ms | — | C | 最新、搜索、MP4 |
| `zbporn` | ZB Porn | 英文成人视频站 | 欧美 | 3031 ms | — | A | 最新/分类、搜索、MP4/HLS |

### 三次元图集（gallery，164 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `2busty` | 2Busty | 巨乳写真与图片站 | 欧美 | 6040 ms | — | C | 最新、搜索、整套原图 |
| `30galleries` | 30Galleries | 每日更新裸体写真图集 | 欧美 | 3077 ms | — | A | 最新、搜索、整套原图 |
| `40somethingxxx` | 40Somethingxxx | 成熟女性写真图集 | 欧美 | 3773 ms | — | A | 最新、搜索、整套原图 |
| `4khdcom` | 4KHD | 英文图集站 | 欧美 | 3606 ms | — | A | 最新、搜索、整套原图 |
| `4kupnet` | 4KUP 亚洲写真 | 英文图集站 | 欧美 | 4430 ms | — | B | 最新、搜索、整套原图 |
| `aagfans` | AAG Fans | 英文图集站 | 欧美 | 2121 ms | — | A | 最新、搜索、整套原图 |
| `adultgamescollector` | Adultgamescollector | 成人游戏收集目录 | 欧美 | 4531 ms | — | B | 最新、搜索、整套原图 |
| `adultgamesportal` | Adultgamesportal | 成人游戏门户 | 欧美 | 3851 ms | — | A | 最新、搜索、整套原图 |
| `adultovip` | Adulto VIP | 成人图集与视频站 | 巴西 | 3377 ms | — | A | 最新、搜索、整套原图 |
| `adultvisor` | Adultvisor | 成人游戏、直播与视频目录 | 欧美 | 2907 ms | — | A | 最新、搜索、整套原图 |
| `aigenerationporn` | Aigenerationporn | AI 成人工具评测与目录 | 欧美 | 3918 ms | — | A | 最新、搜索、整套原图 |
| `aipornratings` | Aipornratings | AI 成人应用评测 | 欧美 | 3769 ms | — | A | 最新、搜索、整套原图 |
| `allnudecelebs` | AllNudeCelebs | 名人裸照与性爱视频 | 欧美 | 3293 ms | — | A | 最新、搜索、整套原图 |
| `amazonlove` | Love Asian Babes | 英文图集站 | 欧美 | 5385 ms | — | B | 最新、搜索、整套原图 |
| `anesidoralove` | AnesidoraLove | 成人用品商店 | 欧美 | 7195 ms | — | C | 最新、搜索、整套原图 |
| `asiansexiestgirls` | AsianSexiestGirls | 亚洲女性写真图集 | 亚洲 | 3267 ms | — | A | 最新、搜索、整套原图 |
| `asianude4u` | Asianude4u | 英文图集站 | 欧美 | 5090 ms | — | B | 最新、搜索、整套原图 |
| `athreascanscom` | Athrea Scans | 英文图集站 | 欧美 | 9068 ms | — | B | 最新、搜索、整套原图 |
| `avbaron` | AVBaron | 日本 AV 资讯与企划介绍 | 日本 | 5301 ms | — | B | 最新、搜索、整套原图 |
| `bananasfamosas` | BananasFamosas | 巴西名人裸照 | 巴西 | 3297 ms | — | A | 最新、搜索、整套原图 |
| `bangingreviews` | Bangingreviews | 成人站点评测与排行 | 欧美 | 5389 ms | — | B | 最新、搜索、整套原图 |
| `bdsmmonster` | Bdsmmonster | 男同 BDSM 视频 | 欧美 | 4145 ms | — | A | 最新、搜索、整套原图 |
| `bestpaidpornsites` | Bestpaidpornsites | 付费成人站排行 | 欧美 | 3667 ms | — | A | 最新、搜索、整套原图 |
| `bestpornreviews` | Bestpornreviews | 成人站点评测 | 欧美 | 3055 ms | — | A | 最新、搜索、整套原图 |
| `blogbigboobscelebrity` | Blog | 巨乳名人博客图集 | 欧美 | 3792 ms | — | A | 最新、搜索、整套原图 |
| `bodgirls` | BodGirls | 欧美写真图集 | 欧美 | 3526 ms | — | A | 最新、搜索、整套原图 |
| `boobieblog` | Boobieblog | 巨乳主题博客 | 欧美 | 10319 ms | #493,696 | D | 最新、搜索、整套原图 |
| `brutalgayvideo` | BrutalGayVideo | 男同 BDSM 视频 | 欧美 | 4038 ms | — | A | 最新、搜索、整套原图 |
| `brutaljav` | BrutalJav | 日本 JAV 粗暴题材 | 日本 | 3278 ms | — | A | 最新、搜索、整套原图 |
| `bugilonly` | Bugilonly | 印尼裸照图集 | 印尼 | 3471 ms | — | A | 最新、搜索、整套原图 |
| `buondua` | BuonDua | 中日韩 Coser 与写真图集 | 亚洲 | 1353 ms | — | A | 最新、搜索、整套原图 |
| `celebjihad` | Celebjihad | 名人裸照 | 欧美 | 3850 ms | #263,452 | S | 最新、搜索、整套原图 |
| `celebritymovieblog` | Celebritymovieblog | 名人裸戏视频与图片 | 欧美 | 2750 ms | — | A | 最新、搜索、整套原图 |
| `ciyuanbaoxiang` | 次元宝箱 | 中文图集站 | 中国 | 4584 ms | — | A | 最新、搜索、整套原图 |
| `coroascaseiras` | CoroasCaseiras | 巴西熟女自拍图集 | 巴西 | 3993 ms | — | A | 最新、搜索、整套原图 |
| `cosblay` | Cos波蕾 | 中文图集站 | 中国 | 2625 ms | — | A | 最新、搜索、整套原图 |
| `coserslove` | Cosers爱 | 中文图集站 | 中国 | 6082 ms | — | C | 最新、搜索、整套原图 |
| `cosmeitu` | COS美图社 | 中文图集站 | 中国 | 3897 ms | — | A | 最新、搜索、整套原图、正文阅读 |
| `cosplayrule34` | Cosplay Rule34 | 英文图集站 | 欧美 | 4058 ms | — | A | 最新、搜索、整套原图 |
| `cuebicbiz` | Cuebic | 日本美少女裸照图集 | 日本 | 4009 ms | — | A | 最新、搜索、整套原图 |
| `cup2d` | Cup2D | 成人写真与 Cosplay 图集 | 越南、泰国 | 2671 ms | — | A | 最新、地区、搜索、整套阅读 |
| `cupidescorts` | Cupidescorts | 英国伴游目录 | 英国 | 8798 ms | #647,964 | C | 最新、搜索、整套原图 |
| `dickhardon` | DickHardOn | 男同裸照图集 | 欧美 | 8318 ms | — | C | 最新、搜索、整套原图 |
| `directbigboobs` | DirectBigBoobs | 巨乳图片合集 | 欧美 | 4363 ms | — | A | 最新、搜索、整套原图 |
| `discountonporn` | Discountonporn | 成人站优惠与排行 | 欧美 | 8562 ms | — | C | 最新、搜索、整套原图 |
| `divasamsterdam` | Divasamsterdam | 阿姆斯特丹伴游 | 荷兰 | 6092 ms | #737,721 | C | 最新、搜索、整套原图 |
| `dojingnet` | Dojing | 印尼文图集站 | 印尼 | 4209 ms | — | B | 最新、搜索、整套原图 |
| `duckgay` | Duckgay | 男同站点评测与目录 | 欧美 | 3336 ms | — | A | 最新、搜索、整套原图 |
| `dynastyseries` | DynastySeries | 成人模特写真 | 欧美 | 2929 ms | — | A | 最新、搜索、整套原图 |
| `ebonysexygirls` | EbonySexyGirls | 黑人性感女性图集 | 欧美 | 2987 ms | — | A | 最新、搜索、整套原图 |
| `edbaron` | EdBaron | 日本少女写真图集 | 日本 | 5475 ms | — | B | 最新、搜索、整套原图 |
| `epicpornpics` | Epicpornpics | 成人图片与图集 | 欧美 | 3370 ms | — | A | 最新、搜索、整套原图 |
| `erohere` | Erohere | 英文图集站 | 欧美 | 6130 ms | — | C | 最新/分类、搜索、整套原图 |
| `erome` | Erome | 英文图集站 | 欧美 | 2966 ms | — | A | 最新、搜索、整套原图 |
| `eroticbeauties` | EroticBeauties | 情色美女写真与 GIF | 欧美 | 3143 ms | — | A | 最新、搜索、整套原图 |
| `eroticcomagazine` | Eroticcomagazine | 情色摄影杂志 | 欧美 | 2993 ms | — | A | 最新、搜索、整套原图 |
| `eurosexygirls` | EuroSexyGirls | 欧洲女性写真图集 | 欧洲 | 3997 ms | — | A | 最新、搜索、整套原图 |
| `everia` | Everia | 英文图集站 | 欧美 | 7439 ms | — | C | 最新/分类、搜索、整套原图 |
| `exoticethiopia` | Exoticethiopia | 埃塞俄比亚伴游 | 埃塞俄比亚 | 6966 ms | #571,090 | C | 最新、搜索、整套原图 |
| `exoticmalawi` | Exoticmalawi | 马拉维伴游 | 马拉维 | 6618 ms | — | C | 最新、搜索、整套原图 |
| `fadadosexo` | Fadadosexo | 巴西成人图集 | 巴西 | 7022 ms | — | C | 最新、搜索、整套原图 |
| `famosasnuas` | FamosasNuAS | 巴西名人裸照 | 巴西 | 4518 ms | — | B | 最新、搜索、整套原图 |
| `fapdungeon` | Fapdungeon | 成人图集站 | 欧美 | 3520 ms | — | A | 最新、搜索、整套原图 |
| `fapello` | Fapello | 英文图集站 | 欧美 | — | — | D | 最新、整套原图 |
| `fapelloleaks` | Fapelloleaks | 成人泄露图集 | 欧美 | 2679 ms | — | C | 最新、搜索、整套原图 |
| `femjoyhunter` | Femjoy Hunter | 英文图集站 | 欧美 | 2839 ms | — | A | 最新/分类、整套原图 |
| `findvrporn` | Findvrporn | VR 成人站评测与排行 | 欧美 | 5134 ms | — | B | 最新、搜索、整套原图 |
| `fuligirl` | 福利姬美图 | 亚洲福利姬写真 | 亚洲 | 6633 ms | — | C | 最新、整套原图 |
| `galleryepic` | Gallery Epic | 英文图集站 | 欧美 | 6955 ms | — | C | 最新、整套原图 |
| `gaybf` | Gaybf | 男同素人视频与图片 | 欧美 | 3649 ms | — | A | 最新、搜索、整套原图 |
| `gaybodyblog` | Gaybodyblog | 男模裸照与男同视频 | 欧美 | 2928 ms | — | A | 最新、搜索、整套原图 |
| `gaymalecelebs` | GayMaleCelebs | 男性名人裸照 | 欧美 | 3511 ms | — | A | 最新、搜索、整套原图 |
| `gayteenlove` | Gayteenlove | 男同视频与图片 | 欧美 | 6619 ms | — | C | 最新、搜索、整套原图 |
| `gioitinhtre` | Gioitinhtre | 越南情色图片与图集 | 越南 | 4553 ms | — | B | 最新、搜索、整套原图 |
| `girlsescortamsterdam` | Girlsescortamsterdam | 阿姆斯特丹伴游 | 荷兰 | 4675 ms | #627,187 | D | 最新、搜索、整套原图 |
| `goddessporn` | GoddessPorn | 女神题材成人内容 | 欧美 | 3619 ms | — | A | 最新、搜索、整套原图 |
| `hentai20io` | Hentai20.io | 英文图集站 | 欧美 | 6302 ms | — | B | 最新、搜索、整套原图 |
| `hentaicosplay` | Hentai Cosplay | 英文图集站 | 欧美 | — | — | D | 最新/分类、搜索、整套原图、MP4/HLS |
| `hotcartoon` | HotCartoon | 卡通成人视频 | 欧美 | 7421 ms | — | C | 最新、搜索、整套原图 |
| `hotgirl` | HotGirl.asia | 亚洲写真与 Coser 图集 | 亚洲 | 4385 ms | — | A | 最新/分类、搜索、整套原图 |
| `imgcup` | ImgCup | 英文图集站 | 欧美 | 4900 ms | — | A | 最新、搜索、整套原图 |
| `interracialfuckfan` | InterracialFuckFan | 跨种族成人视频 | 欧美 | 3553 ms | — | A | 最新、搜索、整套原图 |
| `jackandjilladult` | Jackandjilladult | 成人用品商店 | 欧美 | 4201 ms | #814,993 | A | 最新、搜索、整套原图 |
| `javfree` | JavFree | 日本 JAV 高清视频 | 日本 | 2526 ms | — | A | 最新、搜索、整套原图 |
| `javplatform` | Javplatform | 日本 JAV 特殊题材 | 日本 | 3148 ms | — | A | 最新、搜索、整套原图 |
| `javprice` | Javprice | 日本 JAV 猎奇题材 | 日本 | 3114 ms | — | A | 最新、搜索、整套原图 |
| `jjcos` | JJCOS | 日本写真与 Coser 图集 | 日本 | 5742 ms | — | B | 最新、整套原图 |
| `jrants` | 青年美圖 | 中文图集站 | 中国 | 3607 ms | — | B | 最新、搜索、整套原图 |
| `kanonitv` | KanonITV | 名人照片站 | 欧美 | 7864 ms | — | C | 最新、搜索、整套原图 |
| `kiutaku` | Kiutaku | Coser 写真图集 | 亚洲 | 2370 ms | — | S | 最新、整套原图 |
| `komikpoicom` | Komikpoi | 印尼文图集站 | 印尼 | 4362 ms | — | A | 最新、搜索、整套原图 |
| `latinsexygirls` | LatinSexyGirls | 拉美女性写真图集 | 拉美 | 3478 ms | — | A | 最新、搜索、整套原图 |
| `mangaboostcom` | Manga Boost | 英文图集站 | 欧美 | 3162 ms | — | A | 最新、搜索、整套原图 |
| `mencelebrities` | MenCelebrities | 男性名人裸照与视频 | 欧美 | 3564 ms | — | A | 最新、搜索、整套原图 |
| `meusexogay` | Meusexogay | 巴西男同名人裸照 | 巴西 | 4600 ms | — | B | 最新、搜索、整套原图 |
| `minhamulher` | MinhaMulher | 巴西人妻自拍视频 | 巴西 | 6190 ms | — | C | 最新、搜索、整套原图 |
| `mistressadvisor` | Mistressadvisor | 意大利女支配者目录 | 意大利 | 7474 ms | — | C | 最新、搜索、整套原图 |
| `mmrgb` | MMRGB 魅色 | 中文图集站 | 中国 | 2625 ms | — | A | 最新/分类、整套原图 |
| `mradultaffiliate` | Mradultaffiliate | 成人联盟营销教程 | 欧美 | 2871 ms | — | A | 最新、搜索、整套原图 |
| `mult34` | Mult34 | 3D 成人漫画与图集 | 欧美 | 1924 ms | #499,666 | A | 最新、搜索、整套原图 |
| `munichescorts` | MunichEscorts | 慕尼黑伴游 | 德国 | 5875 ms | — | B | 最新、搜索、整套原图 |
| `mybigtitsbabes` | Mybigtitsbabes | 巨乳美女图集 | 欧美 | 3468 ms | #607,198 | A | 最新、搜索、整套原图 |
| `myhotcomix` | Myhotcomix | 成人漫画与情色动漫 | 欧美 | 3804 ms | — | A | 最新、搜索、整套原图 |
| `mypornadviser` | Mypornadviser | 付费成人站评测 | 欧美 | 3405 ms | #687,743 | A | 最新、搜索、整套原图 |
| `nakedgfs` | NakedGfs | 素人女友裸照 | 欧美 | 6660 ms | — | C | 最新、搜索、整套原图 |
| `nastiestpornstars` | NastiestPornstars | 色情明星写真与视频 | 欧美 | 4828 ms | — | B | 最新、搜索、整套原图 |
| `naturalsfan` | 21NaturalsFan | 21 Naturals 系列视频与图片 | 欧美 | 3677 ms | — | A | 最新、搜索、整套原图 |
| `nnteens` | NNTeens | 少女写真图集 | 欧美 | 3147 ms | — | A | 最新、搜索、整套原图 |
| `nsfwchatbots` | Nsfwchatbots | NSFW AI 聊天目录 | 欧美 | 3710 ms | — | A | 最新、搜索、整套原图 |
| `nubilefilms` | Nubilefilms | Nubile Films 系列视频 | 欧美 | 3692 ms | — | A | 最新、搜索、整套原图 |
| `nuddess` | Nuddess | 裸体女神图集 | 欧美 | 3704 ms | #953,562 | A | 最新、搜索、整套原图 |
| `nudeamateurgirls` | Nudeamateurgirls | 素人裸照 | 欧美 | 5869 ms | — | B | 最新、搜索、整套原图 |
| `nudegirlsalert` | NudeGirlsAlert | 裸体女性图集 | 欧美 | 3123 ms | — | A | 最新、搜索、整套原图 |
| `nudehotbabes` | NudeHotBabes | 辣妹裸照图集 | 欧美 | 3055 ms | — | A | 最新、搜索、整套原图 |
| `nudostar` | NudoStar | 泄露裸照与视频 | 欧美 | 2658 ms | #510,650 | S | 最新、搜索、整套原图 |
| `nvpusa` | 女菩萨 | 中文图集站 | 中国 | 4111 ms | — | A | 最新/分类、搜索、整套原图 |
| `onlyteasefan` | OnlyTeaseFan | OnlyTease 系列图集 | 欧美 | 7157 ms | — | C | 最新、搜索、整套原图 |
| `ososedki` | Ososedki | 英文图集站 | 欧美 | 5887 ms | — | B | 最新、整套原图 |
| `pandalovesporn` | PandaLovesPorn | 成人站排行与评测 | 欧美 | 6520 ms | — | C | 最新、搜索、整套原图 |
| `papoquente` | Papoquente | 巴西成人视频站 | 巴西 | 5772 ms | — | B | 最新、搜索、整套原图 |
| `passionhdfan` | PassionHDFan | Passion-HD 系列视频 | 欧美 | 3643 ms | — | A | 最新、搜索、整套原图 |
| `popwrecked` | Popwrecked | 名人偷拍与走光图集 | 欧美 | 3157 ms | — | A | 最新、搜索、整套原图 |
| `pornfoolery` | Pornfoolery | 成人搞笑内容 | 欧美 | 2751 ms | — | A | 最新、搜索、整套原图 |
| `pornstargold` | PornStarGold | 色情明星图集与视频 | 欧美 | 3500 ms | — | A | 最新、搜索、整套原图 |
| `quadrinhoseroticos` | Quadrinhoseroticos | 巴西成人漫画 | 巴西 | 6170 ms | — | C | 最新、搜索、整套原图 |
| `reachporn` | ReachPorn | 成人站排行与评测 | 欧美 | 4189 ms | #979,175 | A | 最新、搜索、整套原图 |
| `realsexdollpuppen` | Realsexdollpuppen | 德国实体娃娃商店 | 德国 | 11194 ms | — | D | 最新、搜索、整套原图 |
| `rummp` | Rummp | 成人图片与视频 | 欧美 | 3361 ms | — | A | 最新、搜索、整套原图 |
| `russiasexygirls` | Russiasexygirls | 俄罗斯女性写真图集 | 俄罗斯 | 4711 ms | #913,102 | B | 最新、搜索、整套原图 |
| `scandalplanet` | Scandalplanet | 名人丑闻与裸照 | 欧美 | 3502 ms | #522,312 | A | 最新、搜索、整套原图 |
| `seemybf` | SeeMyBF | 男同素人图片与视频 | 欧美 | 3170 ms | — | A | 最新、搜索、整套原图 |
| `sexfiles` | SexFiles | 独舞脱衣图集 | 欧美 | 6381 ms | — | C | 最新、搜索、整套原图 |
| `sexualai` | Sexualai | NSFW AI 聊天目录 | 欧美 | 2763 ms | — | A | 最新、搜索、整套原图 |
| `sexybeauties` | SexyBeauties | 名人模特写真 | 欧美 | 2797 ms | — | A | 最新、搜索、整套原图 |
| `sexymalena` | Sexymalena | 实体娃娃商店 | 欧美 | 7366 ms | — | C | 最新、搜索、整套原图 |
| `shenshi` | 91绅士 | 中文图集站 | 中国 | 3393 ms | — | A | 最新、搜索、整套原图 |
| `sixteenk` | 16K | 中文图集站 | 中国 | 4535 ms | — | B | 最新、整套原图 |
| `sixteenknote` | 16K 梗图库 | 中文图集站 | 中国 | 2739 ms | — | A | 最新、整套原图 |
| `sukabugil` | Sukabugil | 印尼裸照图集 | 印尼 | 3549 ms | — | A | 最新、搜索、整套原图 |
| `tabloidnation` | Tabloidnation | 小报娱乐新闻 | 欧美 | 3114 ms | — | A | 最新、搜索、整套原图 |
| `tehalyans` | 幻次元 | 中文 Cosplay 与写真图集 | 中国 | 1909 ms | — | A | 最新、搜索、整套原图 |
| `telaerotica` | Telaerotica | 巴西成人门户 | 巴西 | 3816 ms | — | A | 最新、搜索、整套原图 |
| `tesudas` | Tesudas | 巴西裸体女性图集 | 巴西 | 5926 ms | — | B | 最新、搜索、整套原图 |
| `thebestfetishsites` | Thebestfetishsites | 恋物成人站排行 | 欧美 | 11057 ms | #115,029 | D | 最新、搜索、整套原图 |
| `thenipslip` | Thenipslip | 名人走光图集 | 欧美 | 9015 ms | #501,796 | D | 最新、搜索、整套原图 |
| `theporncouch` | Theporncouch | 成人站排行与评测 | 欧美 | 13651 ms | — | D | 最新、搜索、整套原图 |
| `thepornguy` | ThePornGuy | 成人站排行与评测 | 欧美 | 12340 ms | #349,579 | D | 最新、搜索、整套原图 |
| `thepornlist` | ThePornList | 成人站排行与评测 | 欧美 | 10591 ms | #162,511 | D | 最新、搜索、整套原图 |
| `tiedfeetguy` | Tiedfeetguy | 恋足与捆绑视频 | 欧美 | 4154 ms | — | A | 最新、搜索、整套原图 |
| `tokar` | Tokar | 英文图集站 | 欧美 | — | — | D | 最新、搜索、整套原图 |
| `tokimekis` | TokimekiS | 日本偶像写真与情色图集 | 日本 | 4275 ms | — | A | 最新、搜索、整套原图 |
| `topaigirlfriend` | Topaigirlfriend | AI 女友应用评测 | 欧美 | 2870 ms | — | A | 最新、搜索、整套原图 |
| `tutu91` | 91图图 | 中文图集站 | 中国 | 13112 ms | — | D | 最新/分类、整套原图 |
| `usasexygirls` | USASexyGirls | 美国女性写真图集 | 美国 | 3739 ms | — | A | 最新、搜索、整套原图 |
| `virtualpornfan` | VirtualPornFan | VR 成人博客 | 欧美 | 7057 ms | — | C | 最新、搜索、整套原图 |
| `voyeurhub` | Voyeurhub | 偷拍与走光视频 | 欧美 | 4758 ms | — | B | 最新、搜索、整套原图 |
| `watchdudes` | WatchDudes | 素人男性裸照 | 欧美 | 7251 ms | — | C | 最新、搜索、整套原图 |
| `wifefuckpics` | Wifefuckpics | 人妻图集 | 欧美 | 7044 ms | — | C | 最新、搜索、整套原图 |
| `wowgirlsfan` | WowGirlsFan | Wow Girls 系列图集 | 欧美 | 3432 ms | — | A | 最新、搜索、整套原图 |
| `xartfan` | Xartfan | X-Art 系列图集与视频 | 欧美 | 3838 ms | — | A | 最新、搜索、整套原图 |
| `xnudes` | XNudes | 巴西裸照图集 | 巴西 | 5723 ms | — | B | 最新、搜索、整套原图 |
| `xxcosplay` | XXCosplay | 英文图集站 | 欧美 | 3664 ms | — | A | 最新、搜索、整套原图 |
| `xxxbios` | XXXBios | 色情明星资料与排行 | 欧美 | 3921 ms | #939,830 | A | 最新、搜索、整套原图 |
| `zhuenci` | 追次元 | 中文图集站 | 中国 | 962 ms | — | A | 最新、搜索、整套原图 |

### 本子 / 漫画（doujin，91 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `3dhentaixxx` | 3D Hentai | 英文漫画站 | 欧美 | 4441 ms | — | A | 最新/分类、搜索、整套原图 |
| `acfan` | ACFAN | 中文漫画站 | 中国 | 8632 ms | — | C | 最新/分类、搜索、整套原图 |
| `aihentai` | Aihentai | AI 成人动漫与工具目录 | 欧美 | 3751 ms | — | A | 最新、搜索、整套原图 |
| `apollcomicses` | Apoll Comics | 西文漫画站 | 欧美 | 3758 ms | — | A | 最新、搜索、整套原图 |
| `arabmanhwacom` | Arab Manhwa | 阿拉伯文漫画站 | 阿拉伯 | 7361 ms | — | C | 最新/分类、搜索、整套原图 |
| `archiviumbarcom` | BarManga | 西文漫画站 | 欧美 | 5159 ms | — | B | 最新、搜索、整套原图 |
| `arenascansorg` | Arena Scans | 英文漫画站 | 欧美 | 2805 ms | — | A | 最新/分类、搜索、整套原图 |
| `astralmangafr` | Astral Manga | 法文漫画站 | 欧美 | 5243 ms | — | B | 最新/分类、搜索、整套原图 |
| `asuratoonsinfo` | Asuratoons | 英文漫画站 | 欧美 | 6457 ms | — | C | 最新/分类、搜索、整套原图 |
| `azporncomics` | Azporncomics | 成人漫画与卡通色情 | 欧美 | 4973 ms | — | B | 最新、搜索、整套原图 |
| `cartoonpornto` | Cartoon Porn | 英文漫画站 | 欧美 | 3107 ms | — | A | 最新/分类、搜索、整套原图 |
| `comicunet` | Comicu | 英文漫画站 | 欧美 | 5370 ms | — | B | 最新/分类、搜索、整套原图 |
| `comixsites` | ComixSites | 成人漫画目录 | 欧美 | 2932 ms | — | A | 最新、搜索、整套原图 |
| `dokimoricom` | DokiMori | 泰文漫画站 | 东南亚 | 8456 ms | — | C | 最新/分类、搜索、整套原图 |
| `dragontranslationorg` | Dragon Translation | 西文漫画站 | 欧美 | 3165 ms | — | A | 最新/分类、搜索、整套原图 |
| `dumangacom` | Du-manga | 英文漫画站 | 欧美 | 8244 ms | — | C | 最新/分类、搜索、整套原图 |
| `erisscans` | Eris Scans | 英文漫画站 | 欧美 | 4568 ms | — | B | 最新/分类、搜索、整套原图 |
| `femdommanga` | FemdomManga | 女性主导成人漫画 | 欧美 | 4197 ms | — | A | 最新、搜索、整套原图 |
| `fsicomics` | Fsicomics | 3D 成人漫画与欧美色情漫画 | 欧美 | 3954 ms | — | A | 最新、搜索、整套原图 |
| `gameossip` | Gameossip | 英文漫画站 | 欧美 | — | — | D | 最新、搜索、整套原图 |
| `goodtoon015com` | GoodToon | 韩文漫画站 | 韩国 | 5750 ms | — | B | 最新/分类、搜索、整套原图 |
| `hdporncomicnet` | HD Porn Comic | 英文漫画站 | 欧美 | 2970 ms | — | A | 最新、搜索、整套原图 |
| `hentai1io` | Hentai1 | 英文漫画站 | 欧美 | 4538 ms | — | B | 最新、搜索、整套原图 |
| `hentai20lol` | Hentai20 | 英文漫画站 | 欧美 | 2885 ms | — | A | 最新、搜索、整套原图 |
| `hentai4free` | Hentai4Free | 免费成人漫画与同人志 | 欧美 | 4581 ms | — | B | 最新、搜索、整套原图 |
| `hentaiclub` | 绅士会所 | 中文漫画站 | 中国 | 5842 ms | — | B | 最新、搜索、整套原图 |
| `hentaiera` | HentaiEra | 成人漫画与同人志 | 欧美 | 2746 ms | #850,612 | S | 4 个分类、搜索、整套原图阅读 |
| `hentaifox` | HentaiFox | 英文同人本与成人漫画图集 | 欧美 | 1552 ms | — | A | 最新、搜索、整套原图 |
| `hentaihighcom` | HentaiHigh | 英文漫画站 | 欧美 | 3796 ms | — | A | 最新/分类、搜索、整套原图 |
| `hentaihousext` | HentaiHouseXT | 葡文漫画站 | 巴西 | 3513 ms | — | A | 最新、搜索、整套原图 |
| `hentaii` | Hentaii | 葡文漫画站 | 巴西 | 3817 ms | — | A | 最新、搜索、整套原图 |
| `hentailorcom` | HentaiLor | 英文漫画站 | 欧美 | 4461 ms | — | A | 最新/分类、搜索、整套原图 |
| `hentaioriginescom` | Hentai Origines | 法文漫画站 | 欧美 | 7502 ms | — | C | 最新/分类、搜索、整套原图 |
| `hentaipornobr` | Hentaipornobr | 葡文漫画站 | 巴西 | 4748 ms | — | B | 最新、搜索、整套原图 |
| `hentairead` | Hentairead | 意大利文漫画站 | 意大利 | 3950 ms | — | A | 最新、搜索、整套原图 |
| `hentaiscanscom` | HentaiScans | 英文漫画站 | 欧美 | 5973 ms | — | B | 最新/分类、搜索、整套原图 |
| `hentaiscantradorg` | Hentai-Scantrad | 法文漫画站 | 欧美 | 6239 ms | — | C | 最新/分类、搜索、整套原图 |
| `hentaitecaonline` | Hentai Teca | 葡文漫画站 | 巴西 | 6615 ms | — | C | 最新/分类、搜索、整套原图 |
| `hentaiwebtooncom` | Hentai Webtoon | 英文漫画站 | 欧美 | 4395 ms | — | A | 最新/分类、搜索、整套原图 |
| `hentaixcomiccom` | HentaiXComic | 英文漫画站 | 欧美 | 4279 ms | — | A | 最新/分类、搜索、整套原图 |
| `hentaixyuricom` | HentaiXYuri | 英文漫画站 | 欧美 | 2792 ms | — | A | 最新/分类、搜索、整套原图 |
| `hindimanhwacom` | HindiManhwa | 印地文漫画站 | 印度 | 3626 ms | — | A | 最新、搜索、整套原图 |
| `hitomi` | Hitomi | 多语言漫画站 | 欧美 | 2565 ms | — | A | 最新/分类、搜索、整套原图 |
| `jellycomicsonline` | Jelly Comics | 越南文漫画站 | 东南亚 | 3909 ms | — | A | 最新/分类、搜索、整套原图 |
| `kanzenininfo` | kanzenin | 印尼文漫画站 | 印尼 | 3277 ms | — | A | 最新、搜索、整套原图 |
| `ksgroupscanscom` | HOME SITE KS Scans | 英文漫画站 | 欧美 | 6491 ms | — | C | 最新/分类、搜索、整套原图 |
| `lofimangacom` | Lofi Manga | 英文漫画站 | 欧美 | 3184 ms | — | A | 最新、搜索、整套原图 |
| `madaradexorg` | MadaraDex | 英文漫画站 | 欧美 | 6688 ms | — | C | 最新/分类、搜索、整套原图 |
| `manga168xcom` | Manga168 | 泰文漫画站 | 东南亚 | — | — | D | 最新/分类、搜索、整套原图 |
| `manga18fxcom` | Manga18fx | 英文漫画站 | 欧美 | 5752 ms | — | B | 最新/分类、搜索、整套原图 |
| `manga18me` | Manga18.me | 英文漫画站 | 欧美 | 4199 ms | — | A | 最新、搜索、整套原图 |
| `manga18xnet` | Manga18x | 英文漫画站 | 欧美 | 2356 ms | — | S | 最新、搜索、整套原图 |
| `mangacrazynet` | MangaCrazy | 英文漫画站 | 欧美 | 4001 ms | — | A | 最新、搜索、整套原图 |
| `mangadasscom` | MangaDass | 英文漫画站 | 欧美 | 4739 ms | — | B | 最新、搜索、整套原图 |
| `mangadistrictcom` | Manga District | 英文漫画站 | 欧美 | 4448 ms | — | A | 最新、搜索、整套原图 |
| `mangaforfreecom` | MangaForFree | 英文漫画站 | 欧美 | 3831 ms | — | A | 最新、搜索、整套原图 |
| `mangafreeinfo` | MANGAFREE | 英文漫画站 | 欧美 | 7337 ms | — | C | 最新/分类、搜索、整套原图 |
| `mangaramacomua` | Mangarama | 乌克兰文漫画站 | 欧美 | 7134 ms | — | C | 最新/分类、搜索、整套原图 |
| `mangasususpace` | MangaSusu | 印尼文漫画站 | 印尼 | 5034 ms | — | B | 最新/分类、搜索、整套原图 |
| `manhwa18dashcom` | Manhwa18Dash | 英文漫画站 | 欧美 | 9792 ms | — | D | 最新/分类、搜索、整套原图 |
| `manhwa18fun` | Manhwa18 | 英文漫画站 | 欧美 | 5710 ms | — | B | 最新、搜索、整套原图 |
| `manhwa18txcom` | Manhwa18TX | 英文漫画站 | 欧美 | 3353 ms | — | A | 最新、搜索、整套原图 |
| `manhwabuddycom` | ManhwaBuddy | 英文漫画站 | 欧美 | 5013 ms | — | B | 最新、搜索、整套原图 |
| `manhwaddictcom` | Manhwaddict | 英文漫画站 | 欧美 | 2706 ms | — | A | 最新/分类、搜索、整套原图 |
| `manhwahubto` | ManhwaHub | 英文漫画站 | 欧美 | 4932 ms | — | B | 最新、搜索、整套原图 |
| `manhwalatinoorg` | Manhwa Latino | 西文漫画站 | 欧美 | 3677 ms | — | A | 最新/分类、搜索、整套原图 |
| `manhwaonlineorg` | ManhwaOnline | 英文漫画站 | 欧美 | 2884 ms | — | A | 最新/分类、搜索、整套原图 |
| `mhua5com` | 漫画屋 | 中文漫画站 | 中国 | 4400 ms | — | A | 最新、搜索、整套原图 |
| `multporn` | Multporn | 成人漫画、同人志与视频 | 欧美 | 2998 ms | #412,172 | S | 最近更新、搜索、整套原图阅读 |
| `myreadingcomiccom` | MyReadingComic.com | 英文漫画站 | 欧美 | 5889 ms | — | B | 最新/分类、搜索、整套原图 |
| `okdoujinxcom` | OK DoujinX | 泰文漫画站 | 东南亚 | 3281 ms | — | A | 最新、整套原图 |
| `porncomicsto` | Porn Comics | 英文漫画站 | 欧美 | 5775 ms | — | B | 最新/分类、搜索、整套原图 |
| `pornhwazcom` | Pornhwaz | 英文漫画站 | 欧美 | 11758 ms | — | D | 最新/分类、搜索、整套原图 |
| `pornmanhuacom` | Porn Manhua | 英文漫画站 | 欧美 | 9184 ms | — | B | 最新、搜索、整套原图 |
| `pornmanhwacom` | Porn-Manhwa | 英文漫画站 | 欧美 | 6601 ms | — | C | 最新/分类、搜索、整套原图 |
| `quadrinhosdesexo` | QuadrinhosDeSexo | 葡文漫画站 | 巴西 | 5643 ms | — | B | 最新、搜索、整套原图 |
| `rawdexnet` | RawDEX | 英文漫画站 | 欧美 | 4169 ms | — | A | 最新/分类、搜索、整套原图 |
| `readmanga18com` | ReadManga18 | 英文漫画站 | 欧美 | 6515 ms | — | C | 最新、搜索、整套原图 |
| `reycomix` | ReyComix | 西文漫画站 | 欧美 | 3148 ms | — | A | 最新、搜索、整套原图 |
| `ruahapchanhday2com` | Ruahap Chanh Day | 越南文漫画站 | 东南亚 | 6284 ms | — | C | 最新、搜索、整套原图 |
| `rubycomicsnet` | Ruby Comics | 英文漫画站 | 欧美 | 3634 ms | — | A | 最新、搜索、整套原图 |
| `shirodoujincom` | ShiroDoujin | 印尼文漫画站 | 印尼 | — | — | D | 最新/分类、搜索、整套原图 |
| `svscomics` | SVSComics | 欧美成人漫画、Hentai 与 3D 图集 | 欧美 | 2562 ms | — | A | 最新、搜索、章节、整套阅读 |
| `tankouhentaicom` | Tankou Hentai | 葡文漫画站 | 巴西 | 3491 ms | — | A | 最新/分类、搜索、整套原图 |
| `tiamanhwacom` | Tia Manhwa | 葡文漫画站 | 巴西 | 6583 ms | — | C | 最新、搜索、整套原图 |
| `tooncrazecom` | ToonCraze | 英文漫画站 | 欧美 | 6049 ms | — | C | 最新/分类、搜索、整套原图 |
| `toonizycom` | Toonizy | 英文漫画站 | 欧美 | 9294 ms | — | D | 最新/分类、搜索、整套原图 |
| `topcomicpornocom` | TopComicPorno | 西文漫画站 | 欧美 | 5298 ms | — | B | 最新/分类、搜索、整套原图 |
| `tophentaicomics` | TopHentaiComics | 成人漫画合集 | 欧美 | 3809 ms | — | A | 最新、搜索、整套原图 |
| `voratoonco` | VoraToon | 印尼文漫画站 | 印尼 | — | — | D | 更新、排行、新上架分页、搜索、整套原图 |
| `xlecx` | Xlecx | 欧美成人漫画、Hentai 与同人图集 | 欧美 | 3384 ms | — | A | 最新、搜索、整套阅读 |

### JAV（jav，9 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `eighteen_av` | 18AV | 中文JAV视频站 | 中国 | 4246 ms | — | A | 最新/分类、搜索、网页播放 |
| `javfc2` | JAVFC2 | 日本 JAV 视频（英文字幕） | 日本 | 6189 ms | — | C | 最新、搜索、MP4/HLS |
| `javgg` | JAVGG | 日本 JAV 视频 | 日本 | — | — | D | 最新、搜索、网页播放 |
| `javhdtv` | javhd高清影院 | 中文字幕日本 AV 在线站 | 日本 | 4188 ms | — | A | 最新、搜索、HLS 中文字幕 |
| `javmovcom` | JAVMOV | 日文JAV视频站 | 日本 | 10777 ms | — | D | 最新/分类、搜索、MP4/HLS |
| `jiuse100` | 九色视频 100 | 中文JAV视频站 | 中国 | — | — | D | 最新、搜索、MP4/HLS |
| `kissjav` | KissJAV | 韩日成人视频 | 韩国/日本 | 3225 ms | #580,666 | A | 最新、搜索、MP4 |
| `pornavhd` | PornAVHD | 日本 JAV 视频 | 日本 | — | — | D | 最新、搜索、网页播放 |
| `vlxx` | VLXX | 越南文JAV视频站 | 东南亚 | 2736 ms | — | A | 最新/分类、搜索、网页播放 |

### 录播（recording，11 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `camstreams` | CamStreams | 摄像头录播视频 | 欧美 | 2807 ms | #690,709 | S | 最新、热门、搜索、多清晰度 MP4 |
| `camwhores` | CamWhores | 摄像头录播视频 | 欧美 | 23534 ms | #437,155 | D | 最新、搜索、MP4 |
| `cloudbate` | CloudBate | Chaturbate 录播 | 欧美 | 3573 ms | — | A | 最新、搜索、MP4 |
| `gay4cam` | Gay4Cam | 男同摄像头录播 | 欧美 | 2483 ms | — | A | 最新、搜索、MP4 |
| `jinricp` | JinriCP | 中文录播站 | 中国 | 4595 ms | — | B | 最新、搜索、MP4/HLS |
| `kbj` | KBJ.im | 韩国 BJ 录播 | 韩国 | 3823 ms | — | A | 最新、搜索、网页播放 |
| `kbjfree` | KBJFree | 韩国 BJ 录播 | 韩国 | — | — | D | 最新/分类、搜索 |
| `sexbjcam` | sexbjcam | 韩国 BJ 录播 | 韩国 | — | — | D | 最新/分类、搜索、网页播放 |
| `sexkbj` | SexKBJ | 韩国 BJ 录播 | 韩国 | 3767 ms | — | A | 最新/分类、搜索、MP4/HLS |
| `thebjav` | thebjav | 韩国 BJ 录播 | 韩国 | 2074 ms | — | S | 最新/分类、搜索、网页播放 |
| `xhomealone` | XHomeAlone | 摄像头录播视频 | 欧美 | 3258 ms | — | A | 最新、搜索、MP4 |

### 二次元图集（illustration，3 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bigtitsaiporn` | BigTitsAIPorn | AI 生成巨乳图集 | 欧美 | 3684 ms | — | A | 最新、搜索、整套原图 |
| `e621` | e621 | 兽向插画与动图 | 欧美 | 2383 ms | #82,474 | S | 官方 API、标签语法、分级筛选、标签联想 |
| `konachan` | Konachan | 动漫壁纸与插画图库 | 日本 | 1119 ms | — | A | 官方 API、标签搜索、原图与样图 |

### 游戏（game，2 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `acgyxjvip` | ACG游戏姬 | 中文 Galgame 与同人游戏下载 | 中国 | 1907 ms | — | A | 最新、搜索、评论、网盘渠道（百度网盘、UC网盘） |
| `shinnku` | 真红小站 | 中文 Galgame 汉化与移植资源 | 中国 | 1664 ms | — | A | 四个分区、名称搜索、直链下载 |


### 音声（asmr，3 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `asmroger` | ASMROGER | 英文音声站 | 欧美 | 3358 ms | — | A | 最新/分类、搜索、网页播放 |
| `asmrone` | ASMR Online | 中文界面的同人音声库 | 日本 | 1628 ms | — | A | 热门/最新/高分、搜索、目录树、MP3 音轨 |
| `japaneseasmr` | Japanese ASMR | 日语同人音声 | 日本 | 2366 ms | — | A | 分级浏览、多音轨 HLS 播放 |

### 小说（novel，3 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `alicesw` | 爱丽丝书屋 | 中文成人小说，排行榜与最新连载 | 中国 | 2090 ms | — | A | 排行榜、最新、搜索、分章正文 |
| `biqu100` | 笔趣100 | 中文小说站 | 中国 | 4089 ms | — | A | 最新、搜索、整套原图、正文阅读 |
| `po18m` | PO18全本 | 中文成人小说 | 中国 | 1526 ms | — | A | 最新、搜索、目录、分章阅读 |

小说站限制说明：爱丽丝书屋对匿名访问只开放每本书的前 3 章正文，第 4 章起返回 `GUEST_LOGIN_REQUIRED`。插件把这种情况报为“需要账号”，列表、搜索、详情和完整目录仍全部可用。

### 短视频（shortvideo，4 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `cosxive` | CosXive | 英文短视频站 | 欧美 | 6447 ms | — | C | 最新/分类、MP4/HLS |
| `twitthub` | TwitHub | 英文短视频站 | 欧美 | — | — | D | 最新、搜索、MP4/HLS |
| `twixive` | Twixive | 英文短视频站 | 欧美 | 7042 ms | — | C | 最新/分类、MP4/HLS |
| `xidofoo` | x豆视频 | 中文短视频站 | 中国 | 3280 ms | — | A | 最新/分类、MP4/HLS |

### 里番（anime，4 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `avbebeorg` | avbebe.org | 中文里番视频 | 日本 | — | — | D | 最新、搜索、MP4/HLS |
| `cartoonpornpro` | Cartoon Porn | 英文里番视频站 | 欧美 | 4635 ms | — | B | 最新/分类、搜索、MP4/HLS |
| `hentaiz2` | HentaiZ | 越南文里番视频站 | 东南亚 | — | — | D | 最新/分类、搜索、MP4/HLS |
| `hstream` | HStream | 英文里番视频站 | 欧美 | 4303 ms | — | A | 最新、搜索、MP4/HLS |

### AI 短剧（aiDrama，1 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `languodrama` | 蓝果短剧 | 中文男同 AI 短剧与 GV | 中国 | 854 ms | — | A | 最新、搜索、多集 HLS |

### 其他（other，1 个）

| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `xiaohuangniao` | 小黄鸟 | 中文 Twitter 图文与视频站 | 中国 | 4059 ms | — | A | 图文/视频帖子、图集、短视频模式、搜索 |

### 站点来源

站点发现分六轮，全部是实测筛选：

1. `xxx.xxx` 的 sitemap：1611 个页面爬出 512 个唯一外链域名。
2. 24 个导航/评测站的首页与分页：爬出 3036 个域名。
3. 17 个导航站的 sitemap 深爬：补出 3217 个域名。
4. 已接入的 73 个 KVS 站首页外链（网页环）：补出 234 个外链域名，其中 185 个不在原域名池。
5. 95 个 WordPress 站首页 + 19 个目录/评测站的外链：爬出 2755 个域名，其中 2452 个不在原域名池。
6. GitHub 与评测清单、社区论坛推荐帖做域名比对：与已有 403 个域名去重后，按 Majestic 百万榜流量排名筛出未收录的候选 590 个。

合并去重后逐个探测可达性与平台特征，可访问的站再按 KVS / WordPress 两条路线批量接入，最后全部跑一遍真实请求验证。不可用的站单独记录在「未接入的站点」。

### 两条接入路线

| 路线 | 适用站点 | 原理 |
| --- | --- | --- |
| KVS 模板 | `tools/source-templates/kvs.js` | 详情页 HTML 里的 `video_url` 变量直接给 MP4 地址 |
| WordPress REST | `tools/source-templates/wp-gallery.js` | `/wp-json/wp/v2/posts` 返回 JSON，正文 `<img>` 就是图集 |

两条路线都不需要过 Cloudflare 挑战，这是能稳定验证的前提。

### 请求体量

集体搜索会同时请求所有已安装的站点，单个插件的请求体量直接决定搜索是否卡顿。WordPress 路线按官方插件的取值来：

- 每页 20 条（`per_page=20`），与官方 xiuren、cosplaytele 一致；早期用 100 时单个请求会下载 2～16 MB，六个站点并发就能把出口带宽打满。
- 只请求 `id,title,link,date,excerpt,content` 六个字段（`_fields`），去掉作者、分类、标签等无关数据。
- 请求超时 20 秒，卡住的请求早点让位给下一个站点。
- 图集帖占比低的站点允许向后翻最多 6 页找图集，避免出现空白页。
- 详情页只发一次帖子请求，不再额外探测封面。抽查 137 个站点共 247 张首图，只有 1 张失效（0.4%），而一次探测要 0.5～2.1 秒，代价远大于收益。

KVS 路线单次请求只有几十到几百 KB，无需调整。

部分站点自身响应就慢：boobieblog 的首字节要 4 秒，全文搜索比最新列表再多 2～3 秒，这是对方服务器的查询耗时，插件侧无法缩短。长期超时的站点可以在站点设置里单独关掉。

## 安装

1. 在应用「我的 → 站点 → 添加站点」里粘贴发布清单地址：

   ```
   https://raw.githubusercontent.com/<owner>/<repo>/sources/index.json
   ```

2. 弹窗会列出本仓库的全部站点，逐个点开预览，确认后安装。

`<owner>/<repo>` 换成实际仓库地址。首次使用需要先把本仓库推送到 GitHub，并让发布工作流生成 `sources` 分支（见下文）。

安装后站点显示为「第三方站点」。更新方式是回到站点管理里点「从原地址更新」，第三方源没有后台自动检查更新。

## 目录结构

```
assets/sources/
  index.json               插件清单：key / name / version / minAppVersion / type / category / file / description
  <key>.js                 一个站点一个文件，文件名必须等于 key
tools/
  build_index.mjs          生成发布清单：raw 绝对地址 + sha256
  build_kvs_sources.mjs    按站点表生成 KVS 系插件
  build_kvs_batch.mjs      从 stdin 批量生成 KVS 系插件
  build_kvs_new_sources.mjs  从 .tmp-audit/kvs-sites.json 批量生成第八轮 KVS 站
  build_wp_sources.mjs     按站点表生成 WordPress 图集插件
  build_wp_batch.mjs       从 stdin 批量生成 WordPress 图集插件
  build_wp_new_sources.mjs   从 .tmp-audit/wp-sites.json 批量生成第八轮 WordPress 站
  build_html_new_sources.mjs 从 .tmp-audit/html-sites.json 批量生成 HTML 图集/漫画站
  add_index_entries.mjs    把新生成的插件登记进 index.json
  update_readme_tables.mjs 同步 README 站点表：分类小节数量与新增行
  regenerate_wp_plugins.mjs  模板改动后按原配置重写所有 WordPress 插件
  regenerate_kvs_plugins.mjs  模板改动后按原配置重写所有 KVS 插件
  bump_changed_versions.mjs  比对线上清单，给内容有变化的插件提升版本号
  source-templates/kvs.js  KernelVideoSharing 系站点模板（不是可安装插件）
  source-templates/wp-gallery.js  WordPress 图集站点模板（不是可安装插件）
  source-templates/html-gallery.js  HTML 图集/漫画站点模板（不是可安装插件）
test/
  verify.mjs               单站真实请求验证
  verify_all.mjs           全量并发验证，结果写 full_verify_result.json
  verify_kvs.py            KVS 候选站检测：列表路径、条目数、媒体数
  verify_wp_batch.mjs      WordPress 插件批量验证
  probe_batch.py           批量探测域名可达性与平台特征
  probe_wp.py              WordPress REST API 与内容形态探测
  probe_wp_cpt.py          WordPress 自定义内容类型探测
  check_wp_density.py      统计 WP 站点正文图片密度
  crawl_nav.py             爬导航站首页与分页
  crawl_nav_deep.py        并发深爬导航站 sitemap
  crawl_webring.py         从已接入 KVS 站首页外链找新站
  crawl_seeds.py           从任意种子站首页外链找新站
  crawl_xxx.py             爬 xxx.xxx 的 sitemap
  runner/                  官方 Node 宿主的本地副本（加上了测试用代理支持）
```

## 本地开发

验证脚本复用官方仓库的运行时，只读，不修改官方仓库：

```bash
# 需要先克隆官方仓库到同级目录
git clone https://github.com/twobirdsfly/Hentai-Park.git ../Hentai-Park
npm ci --prefix ../Hentai-Park/tools/source-runner

# 需要代理时（Clash 等），设置 CONNECT 代理
export PARK_TEST_PROXY=http://127.0.0.1:7897

# 全部站点
node test/verify.mjs
# 单站
node test/verify.mjs pornhat
# 全量并发
node test/verify_all.mjs
```

验证覆盖：首页、第二页、搜索、详情、封面解码、章节页图片或视频媒体。封面与章节图必须真正解码成图片，不能只看 HTTP 200。

### 批量新增 KVS 系站点

`tools/build_kvs_batch.mjs` 从 stdin 读站点，每行用 tab 分隔：

```
<key>	<baseUrl>	<listPath>	<name>	<category>
```

```bash
printf 'example\thttps://example.com\t/latest-updates/\tExample\tadult\n' | node tools/build_kvs_batch.mjs
```

非标准详情路径的站（如 `/video/<slug>/`）在生成后给 CONFIG 补一个 `detailPath` 正则。

### 批量新增 WordPress 图集站点

```bash
printf 'example\thttps://example.com\tExample\tgallery\n' | node tools/build_wp_batch.mjs
```

## 发布

```bash
node tools/build_index.mjs \
  --repo <owner>/<repo> \
  --commit "$(git rev-parse HEAD)" \
  --output dist/index.json
```

`build_index.mjs` 会逐条检查 key、版本、分类、文件名，计算脚本 sha256，把 `file` 换成 `https://raw.githubusercontent.com/<owner>/<repo>/<commit>/assets/sources/<key>.js`。可选 `--previous <旧清单>` 用于禁止降版和同版本改内容。

推送 `main` 后，`.github/workflows/publish.yml` 会自动跑一次校验，并把生成结果提交到 `sources` 分支。用户端只需要 `sources` 分支上的 `index.json`。

## 写插件时必须遵守的约束

- `key` 只允许 `[A-Za-z0-9_-]`，1–100 位，不能是 `_app`；不能与官方站点重名。
- `apiVersion` 必须等于应用运行时的 `Park.API_VERSION`（当前 2）。
- `minAppVersion` 不能高于用户安装的应用版本，否则应用拒绝安装。
- 脚本不超过 4 MiB。
- 所有请求走公网 HTTPS，保留 TLS 校验；`domains` 只写站点自身可注册域名，图片 CDN 放 `imageHeaders`/`imageNetwork`，视频放 `media`。
- 界面文案用简体中文原文，并在 `i18n` 里补齐 `zh-Hant`、`ja`、`ko`、`en`、`es`、`ru`、`ar` 七种。
- 修改脚本必须同时提高脚本内的 `version` 和 `index.json` 中的 `version`。

协议全文见官方仓库的 `docs/SOURCE_API.md`。

## 提交新站点

想收录某个站点，可以在[征集贴 #4](https://github.com/sucipnoto5-bit/hentaipark-thirdparty/issues/4)回复，或另开 issue 并套用「提交新站点」模板，一个站点一份，按模板填写名称、主页、类型、语言或地区、访问方式、内容形态和示例页面。镜像域名、地区限制、需要登录等情况写在补充说明里，不要贴账号、密码、Cookie、Token、抓包或带完整签名参数的地址。

提交后用与现有插件相同的验证逐项实测：列表、翻页、搜索、详情、封面解码和章节或视频媒体。与本仓库及官方站点重复、强制登录或付费才能看内容、站点失效或被 Cloudflare 拦截、解析不出媒体的，不予收录并回复原因。通过的按官方插件协议自行编写插件，不直接使用提交的脚本，但可以附上站点结构说明。

## 未接入的站点

另有部分站点实测后因站点侧原因（Cloudflare 人机挑战、登录或付费限制、区域限制、媒体地址无法直链等）拿不到可用内容，未列入清单。

## 免责

本仓库只包含站点解析脚本，不托管任何内容。内容与访问权限由原站决定，仅限成年人在当地法律允许的范围内使用。
