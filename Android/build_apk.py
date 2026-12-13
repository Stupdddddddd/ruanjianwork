"""Offline debug build. Requires Python 3.9+, JDK 17/21 and Android SDK 35."""
import os
import subprocess
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
MAIN = ROOT / 'app/src/main'
WEB = ROOT.parent / 'HarmonyOS/entry/src/main/resources/rawfile'
OUT = ROOT / 'build/offline'
SDK = Path(os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT') or 'sdk')
TOOLS = Path(os.getenv('BUILD_TOOLS') or SDK / 'build-tools/35.0.1')
ANDROID = Path(os.getenv('ANDROID_JAR') or SDK / 'platforms/android-35/android.jar')
JAVA = Path(os.environ['JAVA_HOME']) / 'bin'
WIN = os.name == 'nt'


def run(tool, *args):
    subprocess.run([str(tool), *map(str, args)], cwd=OUT, check=True)


def build():
    if not (ANDROID.is_file() and (WEB / 'index.html').is_file()):
        raise SystemExit('Check SDK paths and keep the HarmonyOS directory next to Android.')
    OUT.mkdir(parents=True, exist_ok=True)
    classes = OUT / 'classes'
    classes.mkdir(exist_ok=True)
    # Gradle sets the package and version in the merged manifest. For the offline
    # build write the same fields into a new manifest without editing the source.
    ns = 'http://schemas.android.com/apk/res/android'
    ET.register_namespace('android', ns)
    tree = ET.parse(MAIN / 'AndroidManifest.xml')
    tree.getroot().attrib.update({'package': 'com.campus.yuyuan',
        '{'+ns+'}versionCode': '1', '{'+ns+'}versionName': '1.0'})
    tree.write(OUT / 'AndroidManifest.xml', encoding='utf-8', xml_declaration=True)
    run(TOOLS/'aapt2', 'compile','--dir',MAIN/'res','-o','res.zip')
    run(TOOLS/'aapt2', 'link','-I',ANDROID,'--manifest','AndroidManifest.xml',
        '--min-sdk-version','26','--target-sdk-version','35','-A',WEB,
        '-o','base.apk','res.zip')
    run(JAVA/'javac','-encoding','UTF-8','--release','11','-classpath',ANDROID,
        '-d',classes,*sorted((MAIN/'java').rglob('*.java')))
    run(JAVA/'java','-cp',TOOLS/'lib/d8.jar','com.android.tools.r8.D8',
        '--min-api','26','--lib',ANDROID,'--output',OUT,*sorted(classes.rglob('*.class')))
    with ZipFile(OUT/'base.apk','a',ZIP_DEFLATED) as apk:
        apk.write(OUT/'classes.dex','classes.dex')
    run(TOOLS/'zipalign','-f','4','base.apk','aligned.apk')
    # This local test key must never be used for release signing.
    if not (OUT/'debug.jks').exists():
        run(JAVA/'keytool','-genkeypair','-keystore','debug.jks','-storepass','android',
            '-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-validity','3650',
            '-dname','CN=Android Debug,O=Course,C=CN')
    apk = OUT / 'Yuyuan-debug.apk'
    signer = ('-jar',TOOLS/'lib/apksigner.jar')
    run(JAVA/'java',*signer,'sign','--ks','debug.jks','--ks-pass','pass:android',
        '--out',apk,'aligned.apk')
    run(JAVA/'java',*signer,'verify','--verbose',apk)
    with ZipFile(apk) as built:
        for file in WEB.iterdir():
            if file.is_file() and built.read('assets/'+file.name) != file.read_bytes():
                raise RuntimeError('Resource mismatch: '+file.name)
    print(apk)


if __name__ == '__main__':
    build()

