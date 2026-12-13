import { common } from '@kit.AbilityKit'
import { webview } from '@kit.ArkWeb'

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController()
  private isHome: boolean = true

  onBackPress(): boolean {
    if (this.isHome) {
      return false
    }
    try {
      this.controller.runJavaScript('window.appBack && window.appBack()', (error) => {
        if (error) {
          console.error('Could not handle web navigation: ' + error.message)
        }
      })
    } catch (error) {
      return false
    }
    return true
  }

  private openLink(url: string): boolean {
    if (!url.startsWith('http:') && !url.startsWith('https:')) {
      return false
    }
    const trusted: string[] = ['www.openstreetmap.org', 'hq.hust.edu.cn', 'www.thepaper.cn',
      'www.ctdsb.net', 'dekrt.cn', 'creativecommons.org']
    if (trusted.some((host: string) => url.startsWith('https://' + host + '/'))) {
      const context = this.getUIContext().getHostContext() as common.UIAbilityContext
      if (context) {
        try {
          context.startAbility({ action: 'ohos.want.action.viewData', uri: url }).catch(() => {
            this.getUIContext().getPromptAction().showToast({ message: '无法打开外部浏览器' })
          })
        } catch (error) {
          console.error('Browser unavailable')
        }
      }
    }
    return true
  }

  build() {
    Column() {
      Web({ src: $rawfile('index.html'), controller: this.controller })
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(false)
        .onLoadIntercept((event) => {
          if (event) {
            return this.openLink(event.data.getRequestUrl())
          }
          return false
        })
        .onTitleReceive((event) => {
          if (event) {
            this.isHome = event.title === '喻园食记'
          }
        })
        .width('100%')
        .height('100%')
    }.width('100%').height('100%').backgroundColor('#FAF8F3')
  }
}

