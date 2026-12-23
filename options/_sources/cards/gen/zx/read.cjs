const Z = require('@zxing/library'), { PNG } = require('pngjs'), fs = require('fs');
const p = PNG.sync.read(fs.readFileSync(process.argv[2])), l = new Uint8ClampedArray(p.width * p.height); for (let i = 0; i < l.length; i++) l[i] = (p.data[i * 4] * 306 + p.data[i * 4 + 1] * 601 + p.data[i * 4 + 2] * 117) >> 10;
const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(l, p.width, p.height))); const r = new Z.MultiFormatReader().decode(bmp, new Map([[Z.DecodeHintType.TRY_HARDER, true]])); console.log('decoded:', r.getText(), Z.BarcodeFormat[r.getBarcodeFormat()]);
