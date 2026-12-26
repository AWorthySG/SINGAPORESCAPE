"""Optional, private desktop distributions. Nothing here ships on the site.

Supply official Node.js archives from https://nodejs.org/dist/v24.24.0/
in the runtimes directory. Only the standalone executable and its full
licence are redistributed. The release packaging process never executes it.
"""
from hashlib import sha256
from tarfile import open as open_tar
from zipfile import ZipFile

RELEASE = 'v24.24.0'
# Taken from https://nodejs.org/dist/v24.24.0/SHASUMS256.txt
ARCHIVES = {
    'darwin-arm64': 'a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14',
    'darwin-x64': '584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272',
    'win-x64': '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc',
    'win-arm64': 'e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f',
}


def include(put, directory, system):
    for target, checksum in ARCHIVES.items():
        mac = target.startswith('darwin')
        if system != ('mac' if mac else 'windows'):
            continue
        name = 'node-' + RELEASE + '-' + target
        path = directory / (name + ('.tar.gz' if mac else '.zip'))
        digest = sha256()
        with path.open('rb') as archive:
            for block in iter(lambda: archive.read(1 << 20), b''):
                digest.update(block)
        if digest.hexdigest() != checksum:
            raise ValueError('The Node.js release archive did not match its pinned digest. Re-download ' + path.name)
        prefix = 'runtime/' + target + '/'
        if mac:
            with open_tar(path, 'r:gz') as archive:
                put(prefix + 'node', archive.extractfile(name + '/bin/node').read(), True)
                license_text = archive.extractfile(name + '/LICENSE').read()
        else:
            with ZipFile(path) as archive:
                put(prefix + 'node.exe', archive.read(name + '/node.exe'), True)
                license_text = archive.read(name + '/LICENSE')
        put(prefix + 'LICENSE.txt', license_text)
        put(prefix + 'SOURCE.txt', 'Node.js ' + RELEASE + '\nhttps://nodejs.org/dist/' + RELEASE + '/' + path.name + '\n')
