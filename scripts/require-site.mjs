import {siteOrigin} from './site.mjs'
if(!siteOrigin(process.env.SITE_URL)){
  console.error('正式发布前请设置 SITE_URL 为实际的 HTTPS 地址。本地预览可使用 pnpm build。')
  process.exit(1)
}
