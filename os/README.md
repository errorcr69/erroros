# Free operating systems bundled with ErrorOS

These images are free software. ErrorOS ships them unmodified so they can boot in the browser emulator (`run.html`). ErrorOS is not affiliated with these projects.

The two big images are split into 3 MB parts (`.000`, `.001`, ...). The page downloads the parts and joins them back together. `catalog.json` lists each image's size and SHA-256 so you can check the result.

## KolibriOS (`kolibrios.img`, 1.44 MB floppy)
- Build: 0.7.7.0+8930-d50642c, from https://builds.kolibrios.org/en_US/latest-img.7z
- License: GPL v2
- Source: https://git.kolibrios.org/KolibriOS/kolibrios

## FreeDOS 1.3 Lite (`freedos-1.3-lite.img.gz`, 32 MB disk, gzip)
- From the official FD13-LiteUSB.zip: https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.3/official/
- License: GPL and other free licenses (see each package)
- Source: https://www.freedos.org/ and https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/

## Tiny Core Linux 15 (`tinycore-15.iso`, 24 MB CD)
- From http://tinycorelinux.net/15.x/x86/release/TinyCore-current.iso
- License: GPL v2 (kernel, BusyBox and others)
- Source: http://tinycorelinux.net/15.x/x86/release/src/
