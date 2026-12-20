// Both a custom host and a GitHub project path are supported.
export function siteOrigin(input){
  if(!input?.trim())return ''
  const u=new URL(input)
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!/^\/(?:[A-Za-z0-9_.-]+\/?)*$/.test(u.pathname))
    throw Error('SITE_URL 须为 HTTPS 网址，可包含仓库名，不能包含身份信息、参数或锚点。')
  return u.origin+u.pathname.replace(/\/$/,'')
}
export function sitePath(value=process.env.SITE_URL){
  const base=siteOrigin(value)
  return base ? new URL(base).pathname.replace(/\/$/,'') : ''
}
