"""Create reproducible-layout release archives from the actual built files."""
import argparse
from pathlib import Path
import shutil
import tarfile
import tempfile
import zipfile

def package(binary, dest, stem, linux, web=None):
    dest.mkdir(parents=True, exist_ok=True)
    if not binary.is_file() or not binary.stat().st_size:
        raise ValueError('Missing executable')
    with tempfile.TemporaryDirectory() as temp:
        root=Path(temp)
        exe=root/('UniversalDashboard' if linux else 'UniversalDashboard.exe')
        shutil.copyfile(binary,exe)
        exe.chmod(0o755)
        if web is not None:
            if not (web/'index.html').is_file():
                raise ValueError('Missing frontend index')
            if any(p.is_symlink() for p in web.rglob('*')):
                raise ValueError('Frontend symlinks are forbidden')
            shutil.copytree(web,root/'web'/'dist')
        out=dest/(stem+('.tar.gz' if linux else '.zip'))
        if linux:
            with tarfile.open(out,'w:gz',format=tarfile.USTAR_FORMAT) as archive:
                for p in sorted(root.rglob('*')):
                    archive.add(p,arcname=p.relative_to(root).as_posix(),recursive=False)
        else:
            with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as archive:
                for p in sorted(root.rglob('*')):
                    if p.is_file():
                        archive.write(p,p.relative_to(root).as_posix())
        return out

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--binary',required=True,type=Path)
    p.add_argument('--dest',default=Path('packages'),type=Path)
    p.add_argument('--stem',required=True)
    p.add_argument('--os',choices=['linux','windows'],required=True)
    p.add_argument('--web',type=Path)
    a=p.parse_args()
    print(package(a.binary,a.dest,a.stem,a.os=='linux',a.web))
