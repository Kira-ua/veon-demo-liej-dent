import { A as AstroError, E as ExpectedImage, L as LocalImageUsedWrongly, M as MissingImageDimension, U as UnsupportedImageFormat, I as IncompatibleDescriptorOptions, d as UnsupportedImageConversion, t as toStyleString, N as NoImageMetadata, F as FailedToFetchRemoteImageDimensions, e as ExpectedImageOptions, f as ExpectedNotESMImage, g as InvalidImageService, c as createComponent, h as ImageMissingAlt, m as maybeRenderHead, b as addAttribute, s as spreadAttributes, a as renderTemplate, i as createAstro, j as ExperimentalFontsNotEnabled, k as FontFamilyNotFound, u as unescapeHTML, l as renderSlot, r as renderComponent, n as renderScript } from './astro/server_fy4hP4-a.mjs';
import 'kleur/colors';
import { $ as $$Base } from './Base_D2fp4beg.mjs';
import { joinPaths, isRemotePath } from '@astrojs/internal-helpers/path';
import { isRemoteAllowed } from '@astrojs/internal-helpers/remote';
import * as mime from 'mrmime';
import 'clsx';
import '../renderers.mjs';

const VALID_SUPPORTED_FORMATS = [
  "jpeg",
  "jpg",
  "png",
  "tiff",
  "webp",
  "gif",
  "svg",
  "avif"
];
const DEFAULT_OUTPUT_FORMAT = "webp";
const DEFAULT_HASH_PROPS = [
  "src",
  "width",
  "height",
  "format",
  "quality",
  "fit",
  "position"
];

const DEFAULT_RESOLUTIONS = [
  640,
  // older and lower-end phones
  750,
  // iPhone 6-8
  828,
  // iPhone XR/11
  960,
  // older horizontal phones
  1080,
  // iPhone 6-8 Plus
  1280,
  // 720p
  1668,
  // Various iPads
  1920,
  // 1080p
  2048,
  // QXGA
  2560,
  // WQXGA
  3200,
  // QHD+
  3840,
  // 4K
  4480,
  // 4.5K
  5120,
  // 5K
  6016
  // 6K
];
const LIMITED_RESOLUTIONS = [
  640,
  // older and lower-end phones
  750,
  // iPhone 6-8
  828,
  // iPhone XR/11
  1080,
  // iPhone 6-8 Plus
  1280,
  // 720p
  1668,
  // Various iPads
  2048,
  // QXGA
  2560
  // WQXGA
];
const getWidths = ({
  width,
  layout,
  breakpoints = DEFAULT_RESOLUTIONS,
  originalWidth
}) => {
  const smallerThanOriginal = (w) => !originalWidth || w <= originalWidth;
  if (layout === "full-width") {
    return breakpoints.filter(smallerThanOriginal);
  }
  if (!width) {
    return [];
  }
  const doubleWidth = width * 2;
  const maxSize = originalWidth ? Math.min(doubleWidth, originalWidth) : doubleWidth;
  if (layout === "fixed") {
    return originalWidth && width > originalWidth ? [originalWidth] : [width, maxSize];
  }
  if (layout === "constrained") {
    return [
      // Always include the image at 1x and 2x the specified width
      width,
      doubleWidth,
      ...breakpoints
    ].filter((w) => w <= maxSize).sort((a, b) => a - b);
  }
  return [];
};
const getSizesAttribute = ({
  width,
  layout
}) => {
  if (!width || !layout) {
    return void 0;
  }
  switch (layout) {
    // If screen is wider than the max size then image width is the max size,
    // otherwise it's the width of the screen
    case "constrained":
      return `(min-width: ${width}px) ${width}px, 100vw`;
    // Image is always the same width, whatever the size of the screen
    case "fixed":
      return `${width}px`;
    // Image is always the width of the screen
    case "full-width":
      return `100vw`;
    case "none":
    default:
      return void 0;
  }
};

function isESMImportedImage(src) {
  return typeof src === "object" || typeof src === "function" && "src" in src;
}
function isRemoteImage(src) {
  return typeof src === "string";
}
async function resolveSrc(src) {
  if (typeof src === "object" && "then" in src) {
    const resource = await src;
    return resource.default ?? resource;
  }
  return src;
}

function isLocalService(service) {
  if (!service) {
    return false;
  }
  return "transform" in service;
}
function parseQuality(quality) {
  let result = parseInt(quality);
  if (Number.isNaN(result)) {
    return quality;
  }
  return result;
}
const sortNumeric = (a, b) => a - b;
const baseService = {
  validateOptions(options) {
    if (!options.src || !isRemoteImage(options.src) && !isESMImportedImage(options.src)) {
      throw new AstroError({
        ...ExpectedImage,
        message: ExpectedImage.message(
          JSON.stringify(options.src),
          typeof options.src,
          JSON.stringify(options, (_, v) => v === void 0 ? null : v)
        )
      });
    }
    if (!isESMImportedImage(options.src)) {
      if (options.src.startsWith("/@fs/") || !isRemotePath(options.src) && !options.src.startsWith("/")) {
        throw new AstroError({
          ...LocalImageUsedWrongly,
          message: LocalImageUsedWrongly.message(options.src)
        });
      }
      let missingDimension;
      if (!options.width && !options.height) {
        missingDimension = "both";
      } else if (!options.width && options.height) {
        missingDimension = "width";
      } else if (options.width && !options.height) {
        missingDimension = "height";
      }
      if (missingDimension) {
        throw new AstroError({
          ...MissingImageDimension,
          message: MissingImageDimension.message(missingDimension, options.src)
        });
      }
    } else {
      if (!VALID_SUPPORTED_FORMATS.includes(options.src.format)) {
        throw new AstroError({
          ...UnsupportedImageFormat,
          message: UnsupportedImageFormat.message(
            options.src.format,
            options.src.src,
            VALID_SUPPORTED_FORMATS
          )
        });
      }
      if (options.widths && options.densities) {
        throw new AstroError(IncompatibleDescriptorOptions);
      }
      if (options.src.format === "svg") {
        options.format = "svg";
      }
      if (options.src.format === "svg" && options.format !== "svg" || options.src.format !== "svg" && options.format === "svg") {
        throw new AstroError(UnsupportedImageConversion);
      }
    }
    if (!options.format) {
      options.format = DEFAULT_OUTPUT_FORMAT;
    }
    if (options.width) options.width = Math.round(options.width);
    if (options.height) options.height = Math.round(options.height);
    if (options.layout && options.width && options.height) {
      options.fit ??= "cover";
      delete options.layout;
    }
    if (options.fit === "none") {
      delete options.fit;
    }
    return options;
  },
  getHTMLAttributes(options) {
    const { targetWidth, targetHeight } = getTargetDimensions(options);
    const {
      src,
      width,
      height,
      format,
      quality,
      densities,
      widths,
      formats,
      layout,
      priority,
      fit,
      position,
      ...attributes
    } = options;
    return {
      ...attributes,
      width: targetWidth,
      height: targetHeight,
      loading: attributes.loading ?? "lazy",
      decoding: attributes.decoding ?? "async"
    };
  },
  getSrcSet(options) {
    const { targetWidth, targetHeight } = getTargetDimensions(options);
    const aspectRatio = targetWidth / targetHeight;
    const { widths, densities } = options;
    const targetFormat = options.format ?? DEFAULT_OUTPUT_FORMAT;
    let transformedWidths = (widths ?? []).sort(sortNumeric);
    let imageWidth = options.width;
    let maxWidth = Infinity;
    if (isESMImportedImage(options.src)) {
      imageWidth = options.src.width;
      maxWidth = imageWidth;
      if (transformedWidths.length > 0 && transformedWidths.at(-1) > maxWidth) {
        transformedWidths = transformedWidths.filter((width) => width <= maxWidth);
        transformedWidths.push(maxWidth);
      }
    }
    transformedWidths = Array.from(new Set(transformedWidths));
    const {
      width: transformWidth,
      height: transformHeight,
      ...transformWithoutDimensions
    } = options;
    let allWidths = [];
    if (densities) {
      const densityValues = densities.map((density) => {
        if (typeof density === "number") {
          return density;
        } else {
          return parseFloat(density);
        }
      });
      const densityWidths = densityValues.sort(sortNumeric).map((density) => Math.round(targetWidth * density));
      allWidths = densityWidths.map((width, index) => ({
        width,
        descriptor: `${densityValues[index]}x`
      }));
    } else if (transformedWidths.length > 0) {
      allWidths = transformedWidths.map((width) => ({
        width,
        descriptor: `${width}w`
      }));
    }
    return allWidths.map(({ width, descriptor }) => {
      const height = Math.round(width / aspectRatio);
      const transform = { ...transformWithoutDimensions, width, height };
      return {
        transform,
        descriptor,
        attributes: {
          type: `image/${targetFormat}`
        }
      };
    });
  },
  getURL(options, imageConfig) {
    const searchParams = new URLSearchParams();
    if (isESMImportedImage(options.src)) {
      searchParams.append("href", options.src.src);
    } else if (isRemoteAllowed(options.src, imageConfig)) {
      searchParams.append("href", options.src);
    } else {
      return options.src;
    }
    const params = {
      w: "width",
      h: "height",
      q: "quality",
      f: "format",
      fit: "fit",
      position: "position"
    };
    Object.entries(params).forEach(([param, key]) => {
      options[key] && searchParams.append(param, options[key].toString());
    });
    const imageEndpoint = joinPaths("/C:/Program Files/Git/veon-demo-liej-dent/", imageConfig.endpoint.route);
    return `${imageEndpoint}?${searchParams}`;
  },
  parseURL(url) {
    const params = url.searchParams;
    if (!params.has("href")) {
      return void 0;
    }
    const transform = {
      src: params.get("href"),
      width: params.has("w") ? parseInt(params.get("w")) : void 0,
      height: params.has("h") ? parseInt(params.get("h")) : void 0,
      format: params.get("f"),
      quality: params.get("q"),
      fit: params.get("fit"),
      position: params.get("position") ?? void 0
    };
    return transform;
  }
};
function getTargetDimensions(options) {
  let targetWidth = options.width;
  let targetHeight = options.height;
  if (isESMImportedImage(options.src)) {
    const aspectRatio = options.src.width / options.src.height;
    if (targetHeight && !targetWidth) {
      targetWidth = Math.round(targetHeight * aspectRatio);
    } else if (targetWidth && !targetHeight) {
      targetHeight = Math.round(targetWidth / aspectRatio);
    } else if (!targetWidth && !targetHeight) {
      targetWidth = options.src.width;
      targetHeight = options.src.height;
    }
  }
  return {
    targetWidth,
    targetHeight
  };
}

function isImageMetadata(src) {
  return src.fsPath && !("fsPath" in src);
}

const cssFitValues = ["fill", "contain", "cover", "scale-down"];
function addCSSVarsToStyle(vars, styles) {
  const cssVars = Object.entries(vars).filter(([_, value]) => value !== void 0 && value !== false).map(([key, value]) => `--${key}: ${value};`).join(" ");
  if (!styles) {
    return cssVars;
  }
  const style = typeof styles === "string" ? styles : toStyleString(styles);
  return `${cssVars} ${style}`;
}

const decoder = new TextDecoder();
const toUTF8String = (input, start = 0, end = input.length) => decoder.decode(input.slice(start, end));
const toHexString = (input, start = 0, end = input.length) => input.slice(start, end).reduce((memo, i) => memo + ("0" + i.toString(16)).slice(-2), "");
const readInt16LE = (input, offset = 0) => {
  const val = input[offset] + input[offset + 1] * 2 ** 8;
  return val | (val & 2 ** 15) * 131070;
};
const readUInt16BE = (input, offset = 0) => input[offset] * 2 ** 8 + input[offset + 1];
const readUInt16LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8;
const readUInt24LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16;
const readInt32LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16 + (input[offset + 3] << 24);
const readUInt32BE = (input, offset = 0) => input[offset] * 2 ** 24 + input[offset + 1] * 2 ** 16 + input[offset + 2] * 2 ** 8 + input[offset + 3];
const readUInt32LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16 + input[offset + 3] * 2 ** 24;
const methods = {
  readUInt16BE,
  readUInt16LE,
  readUInt32BE,
  readUInt32LE
};
function readUInt(input, bits, offset, isBigEndian) {
  offset = offset || 0;
  const endian = isBigEndian ? "BE" : "LE";
  const methodName = "readUInt" + bits + endian;
  return methods[methodName](input, offset);
}
function readBox(buffer, offset) {
  if (buffer.length - offset < 4) return;
  const boxSize = readUInt32BE(buffer, offset);
  if (buffer.length - offset < boxSize) return;
  return {
    name: toUTF8String(buffer, 4 + offset, 8 + offset),
    offset,
    size: boxSize
  };
}
function findBox(buffer, boxName, offset) {
  while (offset < buffer.length) {
    const box = readBox(buffer, offset);
    if (!box) break;
    if (box.name === boxName) return box;
    offset += box.size;
  }
}

const BMP = {
  validate: (input) => toUTF8String(input, 0, 2) === "BM",
  calculate: (input) => ({
    height: Math.abs(readInt32LE(input, 22)),
    width: readUInt32LE(input, 18)
  })
};

const TYPE_ICON = 1;
const SIZE_HEADER$1 = 2 + 2 + 2;
const SIZE_IMAGE_ENTRY = 1 + 1 + 1 + 1 + 2 + 2 + 4 + 4;
function getSizeFromOffset(input, offset) {
  const value = input[offset];
  return value === 0 ? 256 : value;
}
function getImageSize$1(input, imageIndex) {
  const offset = SIZE_HEADER$1 + imageIndex * SIZE_IMAGE_ENTRY;
  return {
    height: getSizeFromOffset(input, offset + 1),
    width: getSizeFromOffset(input, offset)
  };
}
const ICO = {
  validate(input) {
    const reserved = readUInt16LE(input, 0);
    const imageCount = readUInt16LE(input, 4);
    if (reserved !== 0 || imageCount === 0) return false;
    const imageType = readUInt16LE(input, 2);
    return imageType === TYPE_ICON;
  },
  calculate(input) {
    const nbImages = readUInt16LE(input, 4);
    const imageSize = getImageSize$1(input, 0);
    if (nbImages === 1) return imageSize;
    const imgs = [imageSize];
    for (let imageIndex = 1; imageIndex < nbImages; imageIndex += 1) {
      imgs.push(getImageSize$1(input, imageIndex));
    }
    return {
      height: imageSize.height,
      images: imgs,
      width: imageSize.width
    };
  }
};

const TYPE_CURSOR = 2;
const CUR = {
  validate(input) {
    const reserved = readUInt16LE(input, 0);
    const imageCount = readUInt16LE(input, 4);
    if (reserved !== 0 || imageCount === 0) return false;
    const imageType = readUInt16LE(input, 2);
    return imageType === TYPE_CURSOR;
  },
  calculate: (input) => ICO.calculate(input)
};

const DDS = {
  validate: (input) => readUInt32LE(input, 0) === 542327876,
  calculate: (input) => ({
    height: readUInt32LE(input, 12),
    width: readUInt32LE(input, 16)
  })
};

const gifRegexp = /^GIF8[79]a/;
const GIF = {
  validate: (input) => gifRegexp.test(toUTF8String(input, 0, 6)),
  calculate: (input) => ({
    height: readUInt16LE(input, 8),
    width: readUInt16LE(input, 6)
  })
};

const brandMap = {
  avif: "avif",
  avis: "avif",
  // avif-sequence
  mif1: "heif",
  msf1: "heif",
  // heif-sequence
  heic: "heic",
  heix: "heic",
  hevc: "heic",
  // heic-sequence
  hevx: "heic"
  // heic-sequence
};
function detectBrands(buffer, start, end) {
  let brandsDetected = {};
  for (let i = start; i <= end; i += 4) {
    const brand = toUTF8String(buffer, i, i + 4);
    if (brand in brandMap) {
      brandsDetected[brand] = 1;
    }
  }
  if ("avif" in brandsDetected || "avis" in brandsDetected) {
    return "avif";
  } else if ("heic" in brandsDetected || "heix" in brandsDetected || "hevc" in brandsDetected || "hevx" in brandsDetected) {
    return "heic";
  } else if ("mif1" in brandsDetected || "msf1" in brandsDetected) {
    return "heif";
  }
}
const HEIF = {
  validate(buffer) {
    const ftype = toUTF8String(buffer, 4, 8);
    const brand = toUTF8String(buffer, 8, 12);
    return "ftyp" === ftype && brand in brandMap;
  },
  calculate(buffer) {
    const metaBox = findBox(buffer, "meta", 0);
    const iprpBox = metaBox && findBox(buffer, "iprp", metaBox.offset + 12);
    const ipcoBox = iprpBox && findBox(buffer, "ipco", iprpBox.offset + 8);
    const ispeBox = ipcoBox && findBox(buffer, "ispe", ipcoBox.offset + 8);
    if (ispeBox) {
      return {
        height: readUInt32BE(buffer, ispeBox.offset + 16),
        width: readUInt32BE(buffer, ispeBox.offset + 12),
        type: detectBrands(buffer, 8, metaBox.offset)
      };
    }
    throw new TypeError("Invalid HEIF, no size found");
  }
};

const SIZE_HEADER = 4 + 4;
const FILE_LENGTH_OFFSET = 4;
const ENTRY_LENGTH_OFFSET = 4;
const ICON_TYPE_SIZE = {
  ICON: 32,
  "ICN#": 32,
  // m => 16 x 16
  "icm#": 16,
  icm4: 16,
  icm8: 16,
  // s => 16 x 16
  "ics#": 16,
  ics4: 16,
  ics8: 16,
  is32: 16,
  s8mk: 16,
  icp4: 16,
  // l => 32 x 32
  icl4: 32,
  icl8: 32,
  il32: 32,
  l8mk: 32,
  icp5: 32,
  ic11: 32,
  // h => 48 x 48
  ich4: 48,
  ich8: 48,
  ih32: 48,
  h8mk: 48,
  // . => 64 x 64
  icp6: 64,
  ic12: 32,
  // t => 128 x 128
  it32: 128,
  t8mk: 128,
  ic07: 128,
  // . => 256 x 256
  ic08: 256,
  ic13: 256,
  // . => 512 x 512
  ic09: 512,
  ic14: 512,
  // . => 1024 x 1024
  ic10: 1024
};
function readImageHeader(input, imageOffset) {
  const imageLengthOffset = imageOffset + ENTRY_LENGTH_OFFSET;
  return [
    toUTF8String(input, imageOffset, imageLengthOffset),
    readUInt32BE(input, imageLengthOffset)
  ];
}
function getImageSize(type) {
  const size = ICON_TYPE_SIZE[type];
  return { width: size, height: size, type };
}
const ICNS = {
  validate: (input) => toUTF8String(input, 0, 4) === "icns",
  calculate(input) {
    const inputLength = input.length;
    const fileLength = readUInt32BE(input, FILE_LENGTH_OFFSET);
    let imageOffset = SIZE_HEADER;
    let imageHeader = readImageHeader(input, imageOffset);
    let imageSize = getImageSize(imageHeader[0]);
    imageOffset += imageHeader[1];
    if (imageOffset === fileLength) return imageSize;
    const result = {
      height: imageSize.height,
      images: [imageSize],
      width: imageSize.width
    };
    while (imageOffset < fileLength && imageOffset < inputLength) {
      imageHeader = readImageHeader(input, imageOffset);
      imageSize = getImageSize(imageHeader[0]);
      imageOffset += imageHeader[1];
      result.images.push(imageSize);
    }
    return result;
  }
};

const J2C = {
  // TODO: this doesn't seem right. SIZ marker doesn't have to be right after the SOC
  validate: (input) => toHexString(input, 0, 4) === "ff4fff51",
  calculate: (input) => ({
    height: readUInt32BE(input, 12),
    width: readUInt32BE(input, 8)
  })
};

const JP2 = {
  validate(input) {
    if (readUInt32BE(input, 4) !== 1783636e3 || readUInt32BE(input, 0) < 1) return false;
    const ftypBox = findBox(input, "ftyp", 0);
    if (!ftypBox) return false;
    return readUInt32BE(input, ftypBox.offset + 4) === 1718909296;
  },
  calculate(input) {
    const jp2hBox = findBox(input, "jp2h", 0);
    const ihdrBox = jp2hBox && findBox(input, "ihdr", jp2hBox.offset + 8);
    if (ihdrBox) {
      return {
        height: readUInt32BE(input, ihdrBox.offset + 8),
        width: readUInt32BE(input, ihdrBox.offset + 12)
      };
    }
    throw new TypeError("Unsupported JPEG 2000 format");
  }
};

const EXIF_MARKER = "45786966";
const APP1_DATA_SIZE_BYTES = 2;
const EXIF_HEADER_BYTES = 6;
const TIFF_BYTE_ALIGN_BYTES = 2;
const BIG_ENDIAN_BYTE_ALIGN = "4d4d";
const LITTLE_ENDIAN_BYTE_ALIGN = "4949";
const IDF_ENTRY_BYTES = 12;
const NUM_DIRECTORY_ENTRIES_BYTES = 2;
function isEXIF(input) {
  return toHexString(input, 2, 6) === EXIF_MARKER;
}
function extractSize(input, index) {
  return {
    height: readUInt16BE(input, index),
    width: readUInt16BE(input, index + 2)
  };
}
function extractOrientation(exifBlock, isBigEndian) {
  const idfOffset = 8;
  const offset = EXIF_HEADER_BYTES + idfOffset;
  const idfDirectoryEntries = readUInt(exifBlock, 16, offset, isBigEndian);
  for (let directoryEntryNumber = 0; directoryEntryNumber < idfDirectoryEntries; directoryEntryNumber++) {
    const start = offset + NUM_DIRECTORY_ENTRIES_BYTES + directoryEntryNumber * IDF_ENTRY_BYTES;
    const end = start + IDF_ENTRY_BYTES;
    if (start > exifBlock.length) {
      return;
    }
    const block = exifBlock.slice(start, end);
    const tagNumber = readUInt(block, 16, 0, isBigEndian);
    if (tagNumber === 274) {
      const dataFormat = readUInt(block, 16, 2, isBigEndian);
      if (dataFormat !== 3) {
        return;
      }
      const numberOfComponents = readUInt(block, 32, 4, isBigEndian);
      if (numberOfComponents !== 1) {
        return;
      }
      return readUInt(block, 16, 8, isBigEndian);
    }
  }
}
function validateExifBlock(input, index) {
  const exifBlock = input.slice(APP1_DATA_SIZE_BYTES, index);
  const byteAlign = toHexString(
    exifBlock,
    EXIF_HEADER_BYTES,
    EXIF_HEADER_BYTES + TIFF_BYTE_ALIGN_BYTES
  );
  const isBigEndian = byteAlign === BIG_ENDIAN_BYTE_ALIGN;
  const isLittleEndian = byteAlign === LITTLE_ENDIAN_BYTE_ALIGN;
  if (isBigEndian || isLittleEndian) {
    return extractOrientation(exifBlock, isBigEndian);
  }
}
function validateInput(input, index) {
  if (index > input.length) {
    throw new TypeError("Corrupt JPG, exceeded buffer limits");
  }
}
const JPG = {
  validate: (input) => toHexString(input, 0, 2) === "ffd8",
  calculate(input) {
    input = input.slice(4);
    let orientation;
    let next;
    while (input.length) {
      const i = readUInt16BE(input, 0);
      if (input[i] !== 255) {
        input = input.slice(i);
        continue;
      }
      if (isEXIF(input)) {
        orientation = validateExifBlock(input, i);
      }
      validateInput(input, i);
      next = input[i + 1];
      if (next === 192 || next === 193 || next === 194) {
        const size = extractSize(input, i + 5);
        if (!orientation) {
          return size;
        }
        return {
          height: size.height,
          orientation,
          width: size.width
        };
      }
      input = input.slice(i + 2);
    }
    throw new TypeError("Invalid JPG, no size found");
  }
};

const KTX = {
  validate: (input) => {
    const signature = toUTF8String(input, 1, 7);
    return ["KTX 11", "KTX 20"].includes(signature);
  },
  calculate: (input) => {
    const type = input[5] === 49 ? "ktx" : "ktx2";
    const offset = type === "ktx" ? 36 : 20;
    return {
      height: readUInt32LE(input, offset + 4),
      width: readUInt32LE(input, offset),
      type
    };
  }
};

const pngSignature = "PNG\r\n\n";
const pngImageHeaderChunkName = "IHDR";
const pngFriedChunkName = "CgBI";
const PNG = {
  validate(input) {
    if (pngSignature === toUTF8String(input, 1, 8)) {
      let chunkName = toUTF8String(input, 12, 16);
      if (chunkName === pngFriedChunkName) {
        chunkName = toUTF8String(input, 28, 32);
      }
      if (chunkName !== pngImageHeaderChunkName) {
        throw new TypeError("Invalid PNG");
      }
      return true;
    }
    return false;
  },
  calculate(input) {
    if (toUTF8String(input, 12, 16) === pngFriedChunkName) {
      return {
        height: readUInt32BE(input, 36),
        width: readUInt32BE(input, 32)
      };
    }
    return {
      height: readUInt32BE(input, 20),
      width: readUInt32BE(input, 16)
    };
  }
};

const PNMTypes = {
  P1: "pbm/ascii",
  P2: "pgm/ascii",
  P3: "ppm/ascii",
  P4: "pbm",
  P5: "pgm",
  P6: "ppm",
  P7: "pam",
  PF: "pfm"
};
const handlers = {
  default: (lines) => {
    let dimensions = [];
    while (lines.length > 0) {
      const line = lines.shift();
      if (line[0] === "#") {
        continue;
      }
      dimensions = line.split(" ");
      break;
    }
    if (dimensions.length === 2) {
      return {
        height: parseInt(dimensions[1], 10),
        width: parseInt(dimensions[0], 10)
      };
    } else {
      throw new TypeError("Invalid PNM");
    }
  },
  pam: (lines) => {
    const size = {};
    while (lines.length > 0) {
      const line = lines.shift();
      if (line.length > 16 || line.charCodeAt(0) > 128) {
        continue;
      }
      const [key, value] = line.split(" ");
      if (key && value) {
        size[key.toLowerCase()] = parseInt(value, 10);
      }
      if (size.height && size.width) {
        break;
      }
    }
    if (size.height && size.width) {
      return {
        height: size.height,
        width: size.width
      };
    } else {
      throw new TypeError("Invalid PAM");
    }
  }
};
const PNM = {
  validate: (input) => toUTF8String(input, 0, 2) in PNMTypes,
  calculate(input) {
    const signature = toUTF8String(input, 0, 2);
    const type = PNMTypes[signature];
    const lines = toUTF8String(input, 3).split(/[\r\n]+/);
    const handler = handlers[type] || handlers.default;
    return handler(lines);
  }
};

const PSD = {
  validate: (input) => toUTF8String(input, 0, 4) === "8BPS",
  calculate: (input) => ({
    height: readUInt32BE(input, 14),
    width: readUInt32BE(input, 18)
  })
};

const svgReg = /<svg\s([^>"']|"[^"]*"|'[^']*')*>/;
const extractorRegExps = {
  height: /\sheight=(['"])([^%]+?)\1/,
  root: svgReg,
  viewbox: /\sviewBox=(['"])(.+?)\1/i,
  width: /\swidth=(['"])([^%]+?)\1/
};
const INCH_CM = 2.54;
const units = {
  in: 96,
  cm: 96 / INCH_CM,
  em: 16,
  ex: 8,
  m: 96 / INCH_CM * 100,
  mm: 96 / INCH_CM / 10,
  pc: 96 / 72 / 12,
  pt: 96 / 72,
  px: 1
};
const unitsReg = new RegExp(
  `^([0-9.]+(?:e\\d+)?)(${Object.keys(units).join("|")})?$`
);
function parseLength(len) {
  const m = unitsReg.exec(len);
  if (!m) {
    return void 0;
  }
  return Math.round(Number(m[1]) * (units[m[2]] || 1));
}
function parseViewbox(viewbox) {
  const bounds = viewbox.split(" ");
  return {
    height: parseLength(bounds[3]),
    width: parseLength(bounds[2])
  };
}
function parseAttributes(root) {
  const width = extractorRegExps.width.exec(root);
  const height = extractorRegExps.height.exec(root);
  const viewbox = extractorRegExps.viewbox.exec(root);
  return {
    height: height && parseLength(height[2]),
    viewbox: viewbox && parseViewbox(viewbox[2]),
    width: width && parseLength(width[2])
  };
}
function calculateByDimensions(attrs) {
  return {
    height: attrs.height,
    width: attrs.width
  };
}
function calculateByViewbox(attrs, viewbox) {
  const ratio = viewbox.width / viewbox.height;
  if (attrs.width) {
    return {
      height: Math.floor(attrs.width / ratio),
      width: attrs.width
    };
  }
  if (attrs.height) {
    return {
      height: attrs.height,
      width: Math.floor(attrs.height * ratio)
    };
  }
  return {
    height: viewbox.height,
    width: viewbox.width
  };
}
const SVG = {
  // Scan only the first kilo-byte to speed up the check on larger files
  validate: (input) => svgReg.test(toUTF8String(input, 0, 1e3)),
  calculate(input) {
    const root = extractorRegExps.root.exec(toUTF8String(input));
    if (root) {
      const attrs = parseAttributes(root[0]);
      if (attrs.width && attrs.height) {
        return calculateByDimensions(attrs);
      }
      if (attrs.viewbox) {
        return calculateByViewbox(attrs, attrs.viewbox);
      }
    }
    throw new TypeError("Invalid SVG");
  }
};

const TGA = {
  validate(input) {
    return readUInt16LE(input, 0) === 0 && readUInt16LE(input, 4) === 0;
  },
  calculate(input) {
    return {
      height: readUInt16LE(input, 14),
      width: readUInt16LE(input, 12)
    };
  }
};

function readIFD(input, isBigEndian) {
  const ifdOffset = readUInt(input, 32, 4, isBigEndian);
  return input.slice(ifdOffset + 2);
}
function readValue(input, isBigEndian) {
  const low = readUInt(input, 16, 8, isBigEndian);
  const high = readUInt(input, 16, 10, isBigEndian);
  return (high << 16) + low;
}
function nextTag(input) {
  if (input.length > 24) {
    return input.slice(12);
  }
}
function extractTags(input, isBigEndian) {
  const tags = {};
  let temp = input;
  while (temp && temp.length) {
    const code = readUInt(temp, 16, 0, isBigEndian);
    const type = readUInt(temp, 16, 2, isBigEndian);
    const length = readUInt(temp, 32, 4, isBigEndian);
    if (code === 0) {
      break;
    } else {
      if (length === 1 && (type === 3 || type === 4)) {
        tags[code] = readValue(temp, isBigEndian);
      }
      temp = nextTag(temp);
    }
  }
  return tags;
}
function determineEndianness(input) {
  const signature = toUTF8String(input, 0, 2);
  if ("II" === signature) {
    return "LE";
  } else if ("MM" === signature) {
    return "BE";
  }
}
const signatures = [
  // '492049', // currently not supported
  "49492a00",
  // Little endian
  "4d4d002a"
  // Big Endian
  // '4d4d002a', // BigTIFF > 4GB. currently not supported
];
const TIFF = {
  validate: (input) => signatures.includes(toHexString(input, 0, 4)),
  calculate(input) {
    const isBigEndian = determineEndianness(input) === "BE";
    const ifdBuffer = readIFD(input, isBigEndian);
    const tags = extractTags(ifdBuffer, isBigEndian);
    const width = tags[256];
    const height = tags[257];
    if (!width || !height) {
      throw new TypeError("Invalid Tiff. Missing tags");
    }
    return { height, width };
  }
};

function calculateExtended(input) {
  return {
    height: 1 + readUInt24LE(input, 7),
    width: 1 + readUInt24LE(input, 4)
  };
}
function calculateLossless(input) {
  return {
    height: 1 + ((input[4] & 15) << 10 | input[3] << 2 | (input[2] & 192) >> 6),
    width: 1 + ((input[2] & 63) << 8 | input[1])
  };
}
function calculateLossy(input) {
  return {
    height: readInt16LE(input, 8) & 16383,
    width: readInt16LE(input, 6) & 16383
  };
}
const WEBP = {
  validate(input) {
    const riffHeader = "RIFF" === toUTF8String(input, 0, 4);
    const webpHeader = "WEBP" === toUTF8String(input, 8, 12);
    const vp8Header = "VP8" === toUTF8String(input, 12, 15);
    return riffHeader && webpHeader && vp8Header;
  },
  calculate(input) {
    const chunkHeader = toUTF8String(input, 12, 16);
    input = input.slice(20, 30);
    if (chunkHeader === "VP8X") {
      const extendedHeader = input[0];
      const validStart = (extendedHeader & 192) === 0;
      const validEnd = (extendedHeader & 1) === 0;
      if (validStart && validEnd) {
        return calculateExtended(input);
      } else {
        throw new TypeError("Invalid WebP");
      }
    }
    if (chunkHeader === "VP8 " && input[0] !== 47) {
      return calculateLossy(input);
    }
    const signature = toHexString(input, 3, 6);
    if (chunkHeader === "VP8L" && signature !== "9d012a") {
      return calculateLossless(input);
    }
    throw new TypeError("Invalid WebP");
  }
};

const typeHandlers = /* @__PURE__ */ new Map([
  ["bmp", BMP],
  ["cur", CUR],
  ["dds", DDS],
  ["gif", GIF],
  ["heif", HEIF],
  ["icns", ICNS],
  ["ico", ICO],
  ["j2c", J2C],
  ["jp2", JP2],
  ["jpg", JPG],
  ["ktx", KTX],
  ["png", PNG],
  ["pnm", PNM],
  ["psd", PSD],
  ["svg", SVG],
  ["tga", TGA],
  ["tiff", TIFF],
  ["webp", WEBP]
]);
const types = Array.from(typeHandlers.keys());

const firstBytes = /* @__PURE__ */ new Map([
  [56, "psd"],
  [66, "bmp"],
  [68, "dds"],
  [71, "gif"],
  [73, "tiff"],
  [77, "tiff"],
  [82, "webp"],
  [105, "icns"],
  [137, "png"],
  [255, "jpg"]
]);
function detector(input) {
  const byte = input[0];
  const type = firstBytes.get(byte);
  if (type && typeHandlers.get(type).validate(input)) {
    return type;
  }
  return types.find((fileType) => typeHandlers.get(fileType).validate(input));
}

function lookup(input) {
  const type = detector(input);
  if (typeof type !== "undefined") {
    const size = typeHandlers.get(type).calculate(input);
    if (size !== void 0) {
      size.type = size.type ?? type;
      return size;
    }
  }
  throw new TypeError("unsupported file type: " + type);
}

async function imageMetadata(data, src) {
  let result;
  try {
    result = lookup(data);
  } catch {
    throw new AstroError({
      ...NoImageMetadata,
      message: NoImageMetadata.message(src)
    });
  }
  if (!result.height || !result.width || !result.type) {
    throw new AstroError({
      ...NoImageMetadata,
      message: NoImageMetadata.message(src)
    });
  }
  const { width, height, type, orientation } = result;
  const isPortrait = (orientation || 0) >= 5;
  return {
    width: isPortrait ? height : width,
    height: isPortrait ? width : height,
    format: type,
    orientation
  };
}

async function inferRemoteSize(url) {
  const response = await fetch(url);
  if (!response.body || !response.ok) {
    throw new AstroError({
      ...FailedToFetchRemoteImageDimensions,
      message: FailedToFetchRemoteImageDimensions.message(url)
    });
  }
  const reader = response.body.getReader();
  let done, value;
  let accumulatedChunks = new Uint8Array();
  while (!done) {
    const readResult = await reader.read();
    done = readResult.done;
    if (done) break;
    if (readResult.value) {
      value = readResult.value;
      let tmp = new Uint8Array(accumulatedChunks.length + value.length);
      tmp.set(accumulatedChunks, 0);
      tmp.set(value, accumulatedChunks.length);
      accumulatedChunks = tmp;
      try {
        const dimensions = await imageMetadata(accumulatedChunks, url);
        if (dimensions) {
          await reader.cancel();
          return dimensions;
        }
      } catch {
      }
    }
  }
  throw new AstroError({
    ...NoImageMetadata,
    message: NoImageMetadata.message(url)
  });
}

async function getConfiguredImageService() {
  if (!globalThis?.astroAsset?.imageService) {
    const { default: service } = await import(
      // @ts-expect-error
      './sharp_D2RPc0Rm.mjs'
    ).catch((e) => {
      const error = new AstroError(InvalidImageService);
      error.cause = e;
      throw error;
    });
    if (!globalThis.astroAsset) globalThis.astroAsset = {};
    globalThis.astroAsset.imageService = service;
    return service;
  }
  return globalThis.astroAsset.imageService;
}
async function getImage$1(options, imageConfig) {
  if (!options || typeof options !== "object") {
    throw new AstroError({
      ...ExpectedImageOptions,
      message: ExpectedImageOptions.message(JSON.stringify(options))
    });
  }
  if (typeof options.src === "undefined") {
    throw new AstroError({
      ...ExpectedImage,
      message: ExpectedImage.message(
        options.src,
        "undefined",
        JSON.stringify(options)
      )
    });
  }
  if (isImageMetadata(options)) {
    throw new AstroError(ExpectedNotESMImage);
  }
  const service = await getConfiguredImageService();
  const resolvedOptions = {
    ...options,
    src: await resolveSrc(options.src)
  };
  let originalWidth;
  let originalHeight;
  if (options.inferSize && isRemoteImage(resolvedOptions.src) && isRemotePath(resolvedOptions.src)) {
    const result = await inferRemoteSize(resolvedOptions.src);
    resolvedOptions.width ??= result.width;
    resolvedOptions.height ??= result.height;
    originalWidth = result.width;
    originalHeight = result.height;
    delete resolvedOptions.inferSize;
  }
  const originalFilePath = isESMImportedImage(resolvedOptions.src) ? resolvedOptions.src.fsPath : void 0;
  const clonedSrc = isESMImportedImage(resolvedOptions.src) ? (
    // @ts-expect-error - clone is a private, hidden prop
    resolvedOptions.src.clone ?? resolvedOptions.src
  ) : resolvedOptions.src;
  if (isESMImportedImage(clonedSrc)) {
    originalWidth = clonedSrc.width;
    originalHeight = clonedSrc.height;
  }
  if (originalWidth && originalHeight) {
    const aspectRatio = originalWidth / originalHeight;
    if (resolvedOptions.height && !resolvedOptions.width) {
      resolvedOptions.width = Math.round(resolvedOptions.height * aspectRatio);
    } else if (resolvedOptions.width && !resolvedOptions.height) {
      resolvedOptions.height = Math.round(resolvedOptions.width / aspectRatio);
    } else if (!resolvedOptions.width && !resolvedOptions.height) {
      resolvedOptions.width = originalWidth;
      resolvedOptions.height = originalHeight;
    }
  }
  resolvedOptions.src = clonedSrc;
  const layout = options.layout ?? imageConfig.layout ?? "none";
  if (resolvedOptions.priority) {
    resolvedOptions.loading ??= "eager";
    resolvedOptions.decoding ??= "sync";
    resolvedOptions.fetchpriority ??= "high";
    delete resolvedOptions.priority;
  } else {
    resolvedOptions.loading ??= "lazy";
    resolvedOptions.decoding ??= "async";
    resolvedOptions.fetchpriority ??= "auto";
  }
  if (layout !== "none") {
    resolvedOptions.widths ||= getWidths({
      width: resolvedOptions.width,
      layout,
      originalWidth,
      breakpoints: imageConfig.breakpoints?.length ? imageConfig.breakpoints : isLocalService(service) ? LIMITED_RESOLUTIONS : DEFAULT_RESOLUTIONS
    });
    resolvedOptions.sizes ||= getSizesAttribute({ width: resolvedOptions.width, layout });
    delete resolvedOptions.densities;
    resolvedOptions.style = addCSSVarsToStyle(
      {
        fit: cssFitValues.includes(resolvedOptions.fit ?? "") && resolvedOptions.fit,
        pos: resolvedOptions.position
      },
      resolvedOptions.style
    );
    resolvedOptions["data-astro-image"] = layout;
  }
  const validatedOptions = service.validateOptions ? await service.validateOptions(resolvedOptions, imageConfig) : resolvedOptions;
  const srcSetTransforms = service.getSrcSet ? await service.getSrcSet(validatedOptions, imageConfig) : [];
  let imageURL = await service.getURL(validatedOptions, imageConfig);
  const matchesValidatedTransform = (transform) => transform.width === validatedOptions.width && transform.height === validatedOptions.height && transform.format === validatedOptions.format;
  let srcSets = await Promise.all(
    srcSetTransforms.map(async (srcSet) => {
      return {
        transform: srcSet.transform,
        url: matchesValidatedTransform(srcSet.transform) ? imageURL : await service.getURL(srcSet.transform, imageConfig),
        descriptor: srcSet.descriptor,
        attributes: srcSet.attributes
      };
    })
  );
  if (isLocalService(service) && globalThis.astroAsset.addStaticImage && !(isRemoteImage(validatedOptions.src) && imageURL === validatedOptions.src)) {
    const propsToHash = service.propertiesToHash ?? DEFAULT_HASH_PROPS;
    imageURL = globalThis.astroAsset.addStaticImage(
      validatedOptions,
      propsToHash,
      originalFilePath
    );
    srcSets = srcSetTransforms.map((srcSet) => {
      return {
        transform: srcSet.transform,
        url: matchesValidatedTransform(srcSet.transform) ? imageURL : globalThis.astroAsset.addStaticImage(srcSet.transform, propsToHash, originalFilePath),
        descriptor: srcSet.descriptor,
        attributes: srcSet.attributes
      };
    });
  }
  return {
    rawOptions: resolvedOptions,
    options: validatedOptions,
    src: imageURL,
    srcSet: {
      values: srcSets,
      attribute: srcSets.map((srcSet) => `${srcSet.url} ${srcSet.descriptor}`).join(", ")
    },
    attributes: service.getHTMLAttributes !== void 0 ? await service.getHTMLAttributes(validatedOptions, imageConfig) : {}
  };
}

const $$Astro$5 = createAstro();
const $$Image = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$5, $$props, $$slots);
  Astro2.self = $$Image;
  const props = Astro2.props;
  if (props.alt === void 0 || props.alt === null) {
    throw new AstroError(ImageMissingAlt);
  }
  if (typeof props.width === "string") {
    props.width = parseInt(props.width);
  }
  if (typeof props.height === "string") {
    props.height = parseInt(props.height);
  }
  const layout = props.layout ?? imageConfig.layout ?? "none";
  if (layout !== "none") {
    props.layout ??= imageConfig.layout;
    props.fit ??= imageConfig.objectFit ?? "cover";
    props.position ??= imageConfig.objectPosition ?? "center";
  }
  const image = await getImage(props);
  const additionalAttributes = {};
  if (image.srcSet.values.length > 0) {
    additionalAttributes.srcset = image.srcSet.attribute;
  }
  const { class: className, ...attributes } = { ...additionalAttributes, ...image.attributes };
  return renderTemplate`${maybeRenderHead()}<img${addAttribute(image.src, "src")}${spreadAttributes(attributes)}${addAttribute(className, "class")}>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/node_modules/astro/components/Image.astro", void 0);

const $$Astro$4 = createAstro();
const $$Picture = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$4, $$props, $$slots);
  Astro2.self = $$Picture;
  const defaultFormats = ["webp"];
  const defaultFallbackFormat = "png";
  const specialFormatsFallback = ["gif", "svg", "jpg", "jpeg"];
  const { formats = defaultFormats, pictureAttributes = {}, fallbackFormat, ...props } = Astro2.props;
  if (props.alt === void 0 || props.alt === null) {
    throw new AstroError(ImageMissingAlt);
  }
  const scopedStyleClass = props.class?.match(/\bastro-\w{8}\b/)?.[0];
  if (scopedStyleClass) {
    if (pictureAttributes.class) {
      pictureAttributes.class = `${pictureAttributes.class} ${scopedStyleClass}`;
    } else {
      pictureAttributes.class = scopedStyleClass;
    }
  }
  const layout = props.layout ?? imageConfig.layout ?? "none";
  const useResponsive = layout !== "none";
  if (useResponsive) {
    props.layout ??= imageConfig.layout;
    props.fit ??= imageConfig.objectFit ?? "cover";
    props.position ??= imageConfig.objectPosition ?? "center";
  }
  for (const key in props) {
    if (key.startsWith("data-astro-cid")) {
      pictureAttributes[key] = props[key];
    }
  }
  const originalSrc = await resolveSrc(props.src);
  const optimizedImages = await Promise.all(
    formats.map(
      async (format) => await getImage({
        ...props,
        src: originalSrc,
        format,
        widths: props.widths,
        densities: props.densities
      })
    )
  );
  let resultFallbackFormat = fallbackFormat ?? defaultFallbackFormat;
  if (!fallbackFormat && isESMImportedImage(originalSrc) && specialFormatsFallback.includes(originalSrc.format)) {
    resultFallbackFormat = originalSrc.format;
  }
  const fallbackImage = await getImage({
    ...props,
    format: resultFallbackFormat,
    widths: props.widths,
    densities: props.densities
  });
  const imgAdditionalAttributes = {};
  const sourceAdditionalAttributes = {};
  if (props.sizes) {
    sourceAdditionalAttributes.sizes = props.sizes;
  }
  if (fallbackImage.srcSet.values.length > 0) {
    imgAdditionalAttributes.srcset = fallbackImage.srcSet.attribute;
  }
  const { class: className, ...attributes } = {
    ...imgAdditionalAttributes,
    ...fallbackImage.attributes
  };
  return renderTemplate`${maybeRenderHead()}<picture${spreadAttributes(pictureAttributes)}> ${Object.entries(optimizedImages).map(([_, image]) => {
    const srcsetAttribute = props.densities || !props.densities && !props.widths && !useResponsive ? `${image.src}${image.srcSet.values.length > 0 ? ", " + image.srcSet.attribute : ""}` : image.srcSet.attribute;
    return renderTemplate`<source${addAttribute(srcsetAttribute, "srcset")}${addAttribute(mime.lookup(image.options.format ?? image.src) ?? `image/${image.options.format}`, "type")}${spreadAttributes(sourceAdditionalAttributes)}>`;
  })}  <img${addAttribute(fallbackImage.src, "src")}${spreadAttributes(attributes)}${addAttribute(className, "class")}> </picture>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/node_modules/astro/components/Picture.astro", void 0);

const fontsMod = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null
}, Symbol.toStringTag, { value: 'Module' }));

const $$Astro$3 = createAstro();
const $$Font = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$3, $$props, $$slots);
  Astro2.self = $$Font;
  const { internalConsumableMap } = fontsMod;
  if (!internalConsumableMap) {
    throw new AstroError(ExperimentalFontsNotEnabled);
  }
  const { cssVariable, preload = false } = Astro2.props;
  const data = internalConsumableMap.get(cssVariable);
  if (!data) {
    throw new AstroError({
      ...FontFamilyNotFound,
      message: FontFamilyNotFound.message(cssVariable)
    });
  }
  return renderTemplate`${preload && data.preloadData.map(({ url, type }) => renderTemplate`<link rel="preload"${addAttribute(url, "href")} as="font"${addAttribute(`font/${type}`, "type")} crossorigin>`)}<style>${unescapeHTML(data.css)}</style>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/node_modules/astro/components/Font.astro", void 0);

const imageConfig = {"endpoint":{"route":"/_image"},"service":{"entrypoint":"astro/assets/services/sharp","config":{}},"domains":[],"remotePatterns":[],"responsiveStyles":false};
							const getImage = async (options) => await getImage$1(options, imageConfig);

const $$Astro$2 = createAstro();
const $$FutureLink = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$2, $$props, $$slots);
  Astro2.self = $$FutureLink;
  const { note, class: cls } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<span${addAttribute(["future-link", cls], "class:list")} role="link" aria-disabled="true" tabindex="0"> ${renderSlot($$result, $$slots["default"])} <span class="future-link__note" aria-hidden="true">${note}</span> <span class="visually-hidden">(${note})</span> </span>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/FutureLink.astro", void 0);

const $$Astro$1 = createAstro();
const $$Icon = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Icon;
  const { name, size = 20 } = Astro2.props;
  const paths = {
    phone: "M6.6 3.5 9 3l1.6 4-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A15.5 15.5 0 0 1 5 5.5a2 2 0 0 1 1.6-2Z",
    viber: "M12 3c5 0 8.5 2.6 8.5 7.2s-3.5 7.2-8.5 7.2c-.8 0-1.6-.1-2.3-.2L6 20v-3.6C4.2 15.1 3.5 12.9 3.5 10.2 3.5 5.6 7 3 12 3Zm-2.3 4.3c-.4 0-.9.5-.9 1.1 0 1.5 2.6 4.7 4.6 4.9.6 0 1.2-.5 1.2-.9l-1.2-.9-.7.5c-.8-.3-1.6-1.1-1.9-1.9l.5-.7-.9-1.2c-.2-.6-.5-.9-.7-.9Z",
    mail: "M3.5 6h17v12h-17Zm0 0 8.5 7 8.5-7",
    map: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    menu: "M4 7h16M4 12h16M4 17h16",
    close: "M6 6l12 12M18 6 6 18"
  };
  const stroke = name === "menu" || name === "close" || name === "mail" || name === "map";
  return renderTemplate`${maybeRenderHead()}<svg class="icon"${addAttribute(size, "width")}${addAttribute(size, "height")} viewBox="0 0 24 24" aria-hidden="true" focusable="false"${addAttribute(stroke ? "none" : "currentColor", "fill")}${addAttribute(stroke ? "currentColor" : "none", "stroke")}${addAttribute(stroke ? 1.75 : 0, "stroke-width")} stroke-linecap="round" stroke-linejoin="round"><path fill-rule="evenodd"${addAttribute(paths[name], "d")}></path></svg>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Icon.astro", void 0);

const logo = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/logo.CyFTNf4n.png","width":248,"height":51,"format":"png"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/logo.png";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/logo.png");
							return target[name];
						}
					});

const logoMark = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/logo-mark.CKS8Embo.png","width":73,"height":51,"format":"png"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/logo-mark.png";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/logo-mark.png");
							return target[name];
						}
					});

const clinic = {
  name: "Ліей-Дент",
  // company.contacts.phones[0], also Viber
  phone: { href: "tel:+380980344993", text: "+38 098 034 49 93", e164: "+380980344993" },
  // company.contacts.phones[1]
  phoneCity: { href: "tel:+380322328117", text: "(032) 232-81-17", e164: "+380322328117" },
  viber: "viber://chat?number=%2B380980344993",
  email: "liej-dent@ukr.net",
  // company.contacts.addresses[0], W-F014
  street: "проспект Червоної Калини, 64",
  city: "Львів",
  district: "Сихів",
  geo: { lat: 49.79112, lng: 24.05791 },
  map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ліей-Дент, проспект Червоної Калини, 64, Львів"),
  // socials, all confirmed in client.json
  facebook: "https://www.facebook.com/liej.dent.stomatologicna.klinika/",
  facebookPage: "https://www.facebook.com/liejdent/",
  instagram: "https://www.instagram.com/liej_dent/"
};
const services = [
  {
    id: "likuvannya",
    title: "Лікування",
    lead: "від 2 800 грн",
    leadNote: "лікування карієсу, одна поверхня",
    rows: [
      { name: "Лікування карієсу (I поверхня)", price: "2 800 грн" },
      { name: "Робота в каналі з мікроскопом", price: "3 500 грн" },
      { name: "Анестезія, наркоз і седація" },
      { name: "Лікування пульпіту" }
    ],
    more: ["Лікування каналів зуба", "Лікування під мікроскопом"],
    wide: true
  },
  {
    id: "gigiyena",
    title: "Гігієна і ясна",
    lead: "2 200 грн",
    leadNote: "професійна гігієна AirFlow",
    rows: [
      { name: "Професійна гігієна AirFlow", price: "2 200 грн" },
      { name: "Vector-терапія ясен" }
    ],
    more: []
  },
  {
    id: "dytyacha",
    title: "Дитяча стоматологія",
    lead: "від першого зуба",
    leadNote: "дитячий прийом",
    rows: [
      { name: "Карієс молочних зубів" },
      { name: "Видалення молочного зуба" },
      { name: "Лікування під наркозом" },
      { name: "Седація закисом азоту" }
    ],
    more: []
  },
  {
    id: "vidnovlennya",
    title: "Відновлення",
    lead: "від 4 500 грн",
    leadNote: "коронка металокерамічна",
    rows: [
      { name: "Коронка металокерамічна", price: "4 500 грн" },
      { name: "Коронка цирконієва", price: "9 100 грн" },
      { name: "Реставрація зубів" },
      { name: "Мостовидні протези" }
    ],
    more: ["Керамічні коронки", "Знімні протези"],
    wide: true,
    extra: { text: "Імплантація: ціни за етапами", href: "#implants" }
  },
  {
    id: "ortodontiya",
    title: "Ортодонтія",
    lead: "700 грн",
    leadNote: "консультація ортодонта",
    rows: [
      { name: "Консультація ортодонта", price: "700 грн" },
      { name: "Металева брекет-система, одна щелепа", price: "22 800 грн" },
      { name: "Елайнери" },
      { name: "Керамічні та самолігуючі брекети" }
    ],
    more: ["Ретейнери"]
  },
  {
    id: "diagnostyka",
    title: "Діагностика і хірургія",
    lead: "500 грн",
    leadNote: "консультація стоматолога",
    rows: [
      { name: "Консультація стоматолога", price: "500 грн" },
      { name: "Панорамний знімок", price: "380 грн" },
      { name: "КТ-діагностика на власному 3D КТ" },
      { name: "Видалення зуба мудрості" }
    ],
    more: ["Видалення ретинованого зуба"]
  }
];
const implantBrands = [
  { id: "megagen", name: "MegaGen", stage1: "15 500", stage2: "15 500" },
  { id: "straumann", name: "Straumann", stage1: "25 000", stage2: "25 000" },
  { id: "roxolid", name: "Straumann Roxolid", stage1: "31 500", stage2: "31 500" },
  { id: "osstem", name: "Osstem", stage1: null, stage2: null }
];
const insurers = [
  "ЄвроАсистанс",
  "Альфа-Ассістанс А",
  "Альфа-Страхування",
  "Просто-страхування",
  "Альянс Україна",
  "Нова",
  "СОС Сервіс Україна",
  "Прем'єр-Асістанс",
  "ТАС"
];

const $$Header = createComponent(($$result, $$props, $$slots) => {
  const anchors = [
    { href: "#services", label: "\u041F\u043E\u0441\u043B\u0443\u0433\u0438" },
    { href: "#prices", label: "\u0426\u0456\u043D\u0438" },
    { href: "#implants", label: "\u0406\u043C\u043F\u043B\u0430\u043D\u0442\u0430\u0446\u0456\u044F" },
    { href: "#doctors", label: "\u041B\u0456\u043A\u0430\u0440\u0456" },
    { href: "#clinic", label: "\u041A\u043B\u0456\u043D\u0456\u043A\u0430" },
    { href: "#contacts", label: "\u041A\u043E\u043D\u0442\u0430\u043A\u0442\u0438" }
  ];
  const futurePages = ["\u041F\u0440\u043E \u043A\u043B\u0456\u043D\u0456\u043A\u0443", "\u041B\u0456\u043A\u0430\u0440\u0456", "\u0426\u0456\u043D\u0438", "\u0421\u0442\u0440\u0430\u0445\u043E\u0432\u0456 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u0438", "\u0423\u043A\u0440\u0430\u0457\u043D\u0446\u044F\u043C \u0437\u0430 \u043A\u043E\u0440\u0434\u043E\u043D\u043E\u043C", "\u0416\u0443\u0440\u043D\u0430\u043B"];
  const note = "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456";
  return renderTemplate`${maybeRenderHead()}<header class="site-header" data-header data-rec="I-R02,W-SP-R003"> <div class="container site-header__inner"> <a class="logo" href="#top" aria-label="Ліей-Дент, на початок сторінки"> ${renderComponent($$result, "Image", $$Image, { "src": logo, "alt": "", "width": 176, "height": 36, "densities": [1, 2], "loading": "eager", "class": "logo__img logo__img--full" })} ${renderComponent($$result, "Image", $$Image, { "src": logoMark, "alt": "", "width": 43, "height": 30, "densities": [1, 1.5], "loading": "eager", "class": "logo__img logo__img--mark" })} </a> <nav class="nav" aria-label="Розділи сторінки"> <ul class="nav__list"> ${anchors.map((a) => renderTemplate`<li><a class="nav__link"${addAttribute(a.href, "href")}>${a.label}</a></li>`)} </ul> </nav> <div class="site-header__actions"> <a class="header-phone"${addAttribute(clinic.phone.href, "href")}>${clinic.phone.text}</a> <a class="btn btn--primary btn--sm header-book" href="#contacts">Записатись</a> <a class="btn btn--primary btn--sm header-call"${addAttribute(clinic.phone.href, "href")}> ${renderComponent($$result, "Icon", $$Icon, { "name": "phone", "size": 18 })}<span>Подзвонити</span> </a> <details class="mnav" data-mnav> <summary class="mnav__toggle"> <span class="mnav__open">${renderComponent($$result, "Icon", $$Icon, { "name": "menu", "size": 20 })}<span>Меню</span></span> <span class="mnav__close">${renderComponent($$result, "Icon", $$Icon, { "name": "close", "size": 20 })}<span>Закрити</span></span> </summary> <div class="mnav__sheet" id="mobile-menu"> <nav aria-label="Меню" class="mnav__nav"> <ul class="mnav__anchors"> ${anchors.map((a) => renderTemplate`<li><a class="mnav__link"${addAttribute(a.href, "href")}>${a.label}</a></li>`)} </ul> <p class="mnav__label">Сторінки сайту</p> <ul class="mnav__future"> ${futurePages.map((p) => renderTemplate`<li>${renderComponent($$result, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result2) => renderTemplate`${p}` })}</li>`)} </ul> </nav> <div class="mnav__channels"> <a class="btn btn--primary btn--block"${addAttribute(clinic.phone.href, "href")}>${renderComponent($$result, "Icon", $$Icon, { "name": "phone" })}<span>Подзвонити</span></a> <a class="btn btn--secondary btn--block"${addAttribute(clinic.viber, "href")}>${renderComponent($$result, "Icon", $$Icon, { "name": "viber" })}<span>Написати у Viber</span></a> </div> </div> </details> </div> </div> </header> ${renderScript($$result, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Header.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Header.astro", void 0);

const $$Astro = createAstro();
const $$Section = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Section;
  const { id, rec, class: cls, label } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<section${addAttribute(id, "id")}${addAttribute(rec, "data-rec")}${addAttribute(cls, "class")}${addAttribute(label, "aria-label")}> ${renderSlot($$result, $$slots["default"])} </section>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Section.astro", void 0);

const $$Hero = createComponent(($$result, $$props, $$slots) => {
  const span = 2041 - 1995;
  const marks = [
    { year: 1995, text: "\u043F\u0435\u0440\u0448\u0438\u0439 \u043A\u0430\u0431\u0456\u043D\u0435\u0442 \u0443 \u041B\u044C\u0432\u043E\u0432\u0456" },
    { year: 2010, text: "\u0432\u0456\u0434\u043A\u0440\u0438\u043B\u0438\u0441\u044F \u043D\u0430 \u0421\u0438\u0445\u043E\u0432\u0456" },
    { year: 2026, text: "\u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456" },
    { year: 2041, text: "\u0433\u0430\u0440\u0430\u043D\u0442\u0456\u044F \u043D\u0430 \u0456\u043C\u043F\u043B\u0430\u043D\u0442, \u0432\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0439 \u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456" }
  ].map((m, i) => {
    const pos = (m.year - 1995) / span * 100;
    const delay = m.year === 2041 ? 1250 : Math.round(120 + pos / 67.4 * 780);
    return { ...m, pos, i, delay };
  });
  const today = (2026 - 1995) / span * 100;
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "hero", "class": "hero", "rec": "I-R01,G-R002" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container hero__grid"> <div class="hero__main"> <h1 class="hero__title">Сімейна стоматологія на Сихові з 1995 року</h1> <p class="hero__lede">Лікар, ціна і план — до того, як ви сіли в крісло.</p> <div class="hero__actions"> <a class="btn btn--primary btn--lg"${addAttribute(clinic.phone.href, "href")} data-rec="I-R07,W-SP-R009"> ${renderComponent($$result2, "Icon", $$Icon, { "name": "phone" })}<span>Подзвонити</span> </a> <a class="btn btn--secondary btn--lg"${addAttribute(clinic.viber, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "viber" })}<span>Viber</span></a> <a class="hero__number"${addAttribute(clinic.phone.href, "href")}>${clinic.phone.text}</a> </div> <p class="hero__hours"> <span>Пн–Сб 9:00–21:00</span> <span>Невідкладна допомога</span> </p> </div> <nav class="hero__routes" aria-label="З чим ви прийшли" data-rec="I-R02"> <p class="hero__routes-label">З чим ви прийшли</p> <ul> <li><a class="route" href="#likuvannya">Болить зуб</a></li> <li><a class="route" href="#dytyacha">Дитина</a></li> <li><a class="route" href="#implants">Імплант або протез</a></li> </ul> </nav> <figure class="timeline" aria-label="Від 1995 до 2041 року"> <div class="timeline__track" aria-hidden="true"> <span class="timeline__line"${addAttribute(`--to:${today}%`, "style")}></span> <span class="timeline__future"${addAttribute(`--from:${today}%`, "style")}></span> </div> <ol class="timeline__marks"> ${marks.map((m) => renderTemplate`<li${addAttribute(["timeline__mark", { "is-future": m.year === 2041 }], "class:list")}${addAttribute(`--pos:${m.pos}%; --i:${m.i}; --d:${m.delay}ms`, "style")}> <span class="timeline__year">${m.year}</span> <span class="timeline__text">${m.text}</span> </li>`)} </ol> </figure> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Hero.astro", void 0);

const $$Services = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "services", "class": "services", "rec": "I-R03" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container"> <div class="section-head services__head"> <h2 class="section-title" data-reveal>Послуги і ціни</h2> <p class="section-sub">Ціни з прайсу клініки. Після огляду ви отримуєте письмовий план з вартістю кожного етапу.</p> <a class="text-btn"${addAttribute(clinic.phone.href, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "phone", "size": 18 })}<span>Подзвонити і записатись</span></a> </div> <div class="svc-grid" id="prices"> ${services.map((g) => renderTemplate`<article${addAttribute(["svc", { "svc--wide": g.wide }], "class:list")}${addAttribute(g.id, "id")}${addAttribute(`${g.id}-t`, "aria-labelledby")}> <h3 class="svc__title"${addAttribute(`${g.id}-t`, "id")}>${g.title}</h3> <p class="svc__lead"><span class="svc__price">${g.lead}</span><span class="svc__lead-note">${g.leadNote}</span></p> <ul class="svc__rows"> ${g.rows.map((r) => renderTemplate`<li class="svc__row"><span>${r.name}</span>${r.price && renderTemplate`<span class="svc__row-price">${r.price}</span>`}</li>`)} </ul> ${g.more.length > 0 && renderTemplate`<details class="svc__more"> <summary>Ще ${g.more.length === 1 ? "\u043E\u0434\u043D\u0430 \u043F\u043E\u0441\u043B\u0443\u0433\u0430" : `${g.more.length} \u043F\u043E\u0441\u043B\u0443\u0433\u0438`}</summary> <ul class="svc__rows"> ${g.more.map((m) => renderTemplate`<li class="svc__row"><span>${m}</span></li>`)} </ul> </details>`} <div class="svc__foot"> ${g.extra && renderTemplate`<a class="text-link"${addAttribute(g.extra.href, "href")}>${g.extra.text}</a>`} ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456", "class": "svc__future" }, { "default": ($$result3) => renderTemplate`Детальніше про напрямок` })} </div> </article>`)} </div> <p class="services__note">Консультація стоматолога — 500 грн; безкоштовно, якщо лікування почали в той самий візит.</p> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Services.astro", void 0);

const himka = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/himka.CCHAkHtj.jpg","width":1024,"height":1280,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/himka.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/himka.jpg");
							return target[name];
						}
					});

const $$Implants = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "implants", "class": "implants field" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container implants__grid"> <div class="implants__intro"> <h2 class="section-title" data-reveal>Імплантація з гарантією 15 років</h2> <p class="implants__figure" aria-hidden="true">15 років</p> <div class="implants__span" aria-hidden="true"> <span class="implants__year">2026</span> <span class="implants__seg" data-reveal="line"></span> <span class="implants__year">2041</span> </div> <p class="implants__text">Імплант, встановлений у 2026 році, — під гарантією клініки до 2041-го. Це окрема гарантія клініки, крім довічної гарантії виробника.</p> <p class="implants__text">Після операції ви отримуєте паспорт імпланта із серійним номером.</p> </div> <div class="implants__prices"> <fieldset class="brands"> <legend class="brands__legend">Ціна за брендом імпланта</legend> <div class="brands__switch"> ${implantBrands.map((b, i) => renderTemplate`<label class="brands__opt"> <input type="radio" name="brand"${addAttribute(b.id, "value")}${addAttribute(`brand-${b.id}`, "id")}${addAttribute(i === 0, "checked")}> <span>${b.name}</span> </label>`)} </div> <div class="brands__panels"> ${implantBrands.map((b) => renderTemplate`<div class="brand-panel"${addAttribute(b.id, "data-brand")}> <p class="brand-panel__name">${b.name}</p> ${b.stage1 ? renderTemplate`<dl class="stages"> <div class="stage"> <dt>I етап: імплант</dt> <dd><span class="stage__sum">${b.stage1}</span> грн</dd> </div> <div class="stage"> <dt>II етап: формувач, абатмент і коронка</dt> <dd><span class="stage__sum">${b.stage2}</span> грн</dd> </div> </dl>` : renderTemplate`<p class="stage__consult">Ціну на Osstem лікар називає на консультації.</p>`} </div>`)} </div> <p class="brands__final">Остаточна ціна — після огляду та 3D КТ.</p> </fieldset> <dl class="implants__extra"> <div><dt>Кісткова пластика</dt><dd>≈12 000–27 000 грн</dd></div> <div><dt>Синус-ліфтинг</dt><dd>від ≈7 800 грн</dd></div> </dl> <div class="surgeon"> ${renderComponent($$result2, "Picture", $$Picture, { "src": himka, "formats": ["avif", "webp"], "widths": [96, 192], "sizes": "96px", "alt": "\u0425\u0456\u043C\u043A\u0430 \u0412\u043E\u043B\u043E\u0434\u0438\u043C\u0438\u0440 \u0417\u0435\u043D\u043E\u0432\u0456\u0439\u043E\u0432\u0438\u0447", "class": "surgeon__img", "loading": "lazy" })} <p class="surgeon__text">Імплантацію проводить <strong>Хімка Володимир Зеновійович</strong>, засновник клініки, хірург-імплантолог вищої категорії.</p> </div> <div class="implants__cta"> <a class="btn btn--primary"${addAttribute(clinic.viber, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "viber" })}<span>Запитати вартість у Viber</span></a> <a class="field-phone"${addAttribute(clinic.phone.href, "href")}>${clinic.phone.text}</a> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456", "class": "on-field" }, { "default": ($$result3) => renderTemplate`Детальніше про імплантацію` })} </div> </div> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Implants.astro", void 0);

const founder = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/founder.DnCza_oN.jpg","width":842,"height":1052,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/founder.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/founder.jpg");
							return target[name];
						}
					});

const rudnicka = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/rudnicka.OqzmjRJV.jpg","width":1024,"height":1280,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/rudnicka.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/rudnicka.jpg");
							return target[name];
						}
					});

const chuhnicka = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/chuhnicka.B6PyNoBN.jpg","width":1024,"height":1280,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/chuhnicka.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/chuhnicka.jpg");
							return target[name];
						}
					});

const grinechko = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/grinechko.DAjEZmU1.jpg","width":1024,"height":1280,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/grinechko.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/grinechko.jpg");
							return target[name];
						}
					});

const $$Doctors = createComponent(($$result, $$props, $$slots) => {
  const team = [
    { img: rudnicka, name: "\u0420\u0443\u0434\u043D\u0456\u0446\u044C\u043A\u0430 \u041E\u043B\u044C\u0433\u0430 \u0411\u043E\u0433\u0434\u0430\u043D\u0456\u0432\u043D\u0430", role: "\u0414\u0438\u0442\u044F\u0447\u0438\u0439 \u0441\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433" },
    { img: chuhnicka, name: "\u0427\u0443\u0445\u043D\u0456\u0446\u044C\u043A\u0430 \u041B\u0456\u043B\u0456\u044F \u0410\u043D\u0434\u0440\u0456\u0457\u0432\u043D\u0430", role: "\u0421\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433-\u0442\u0435\u0440\u0430\u043F\u0435\u0432\u0442" },
    { img: grinechko, name: "\u0413\u0440\u0438\u043D\u0435\u0447\u043A\u043E \u041E\u043B\u0435\u0441\u044F \u041E\u043B\u0435\u0433\u0456\u0432\u043D\u0430", role: "\u041B\u0456\u043A\u0430\u0440-\u043E\u0440\u0442\u043E\u0434\u043E\u043D\u0442, \u043F\u0440\u0438\u0439\u043C\u0430\u0454 \u0434\u0456\u0442\u0435\u0439 \u0437 2 \u0440\u043E\u043A\u0456\u0432" }
  ];
  const note = "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456";
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "doctors", "class": "doctors" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container"> <h2 class="section-title doctors__title" data-reveal>Лікарі</h2> <div class="founder"> <div class="founder__photo"> ${renderComponent($$result2, "Picture", $$Picture, { "src": founder, "formats": ["avif", "webp"], "widths": [360, 560, 842], "sizes": "(min-width: 1024px) 40vw, (min-width: 768px) 45vw, 100vw", "alt": "\u0425\u0456\u043C\u043A\u0430 \u0412\u043E\u043B\u043E\u0434\u0438\u043C\u0438\u0440 \u0417\u0435\u043D\u043E\u0432\u0456\u0439\u043E\u0432\u0438\u0447 \u0443 \u043A\u0430\u0431\u0456\u043D\u0435\u0442\u0456 \u043A\u043B\u0456\u043D\u0456\u043A\u0438", "loading": "lazy", "data-rec": "W-SP-R004" })} </div> <figure class="founder__words"> <blockquote> <p>Складні випадки хірургії, імплантації та протезування я веду особисто. Перед початком лікування пояснюю план і чому пропоную саме такий підхід.</p> <p>Понад 30 років я тримаюся принципу: немає меж досконалості.</p> </blockquote> <figcaption> <span class="founder__name">Хімка Володимир Зеновійович</span> <span class="founder__role">Засновник клініки, головний лікар, хірург-імплантолог вищої категорії</span> </figcaption> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Сторінка лікаря` })} </figure> </div> <ul class="team"> ${team.map((d) => renderTemplate`<li class="doc"> ${renderComponent($$result2, "Picture", $$Picture, { "src": d.img, "formats": ["avif", "webp"], "widths": [320, 480, 640], "sizes": "(min-width: 1024px) 26vw, (min-width: 600px) 30vw, 100vw", "alt": d.name, "class": "doc__img", "loading": "lazy" })} <h3 class="doc__name">${d.name}</h3> <p class="doc__role">${d.role}</p> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Сторінка лікаря` })} </li>`)} </ul> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Doctors.astro", void 0);

const work = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/clinic-work.B8ExnMa9.jpg","width":1152,"height":768,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/clinic-work.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/aser1/Desktop/liej-dent/site/src/assets/img/clinic-work.jpg");
							return target[name];
						}
					});

const $$Clinic = createComponent(($$result, $$props, $$slots) => {
  const history = [
    { year: "1995", text: "\u041F\u0435\u0440\u0448\u0438\u0439 \u043A\u0430\u0431\u0456\u043D\u0435\u0442 \u0443 \u041B\u044C\u0432\u043E\u0432\u0456" },
    { year: "2010", text: "\u0412\u0456\u0434\u043A\u0440\u0438\u043B\u0438\u0441\u044F \u043D\u0430 \u0421\u0438\u0445\u043E\u0432\u0456, \u043F\u043E\u0440\u0443\u0447 \u0456\u0437 \u0440\u043E\u0434\u0438\u043D\u0430\u043C\u0438, \u044F\u043A\u0456 \u0442\u0443\u0442 \u0436\u0438\u0432\u0443\u0442\u044C" },
    { year: "\u0421\u044C\u043E\u0433\u043E\u0434\u043D\u0456", text: "10 000+ \u043F\u0430\u0446\u0456\u0454\u043D\u0442\u0456\u0432, \u043B\u0456\u043A\u0443\u0454\u0442\u044C\u0441\u044F \u0432\u0436\u0435 \u0442\u0440\u0435\u0442\u0454 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F \u0440\u043E\u0434\u0438\u043D" }
  ];
  const equipment = [
    { name: "3D \u043A\u043E\u043C\u043F'\u044E\u0442\u0435\u0440\u043D\u0438\u0439 \u0442\u043E\u043C\u043E\u0433\u0440\u0430\u0444", gives: "\u0412\u043B\u0430\u0441\u043D\u0438\u0439 \u041A\u0422 \u0456 \u043F\u0430\u043D\u043E\u0440\u0430\u043C\u043D\u0438\u0439 \u0437\u043D\u0456\u043C\u043E\u043A \u043D\u0430 \u043C\u0456\u0441\u0446\u0456, \u0443 \u043A\u043B\u0456\u043D\u0456\u0446\u0456." },
    { name: "\u0421\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u0438\u0439 \u043C\u0456\u043A\u0440\u043E\u0441\u043A\u043E\u043F", gives: "\u041A\u0430\u043D\u0430\u043B\u0438 \u043B\u0456\u043A\u0443\u0454\u043C\u043E \u043F\u0456\u0434 \u0437\u0431\u0456\u043B\u044C\u0448\u0435\u043D\u043D\u044F\u043C: \u043C\u0435\u043D\u0448\u0435 \u0440\u0438\u0437\u0438\u043A\u0443 \u043F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u0438 \u043A\u0430\u043D\u0430\u043B \u0447\u0438 \u0442\u0440\u0456\u0449\u0438\u043D\u0443." },
    { name: "\u0426\u0438\u0444\u0440\u043E\u0432\u0438\u0439 3D-\u0441\u043A\u0430\u043D\u0435\u0440", gives: "\u041E\u043F\u0442\u0438\u0447\u043D\u0456 \u0432\u0456\u0434\u0431\u0438\u0442\u043A\u0438 \u0434\u043B\u044F \u043A\u043E\u0440\u043E\u043D\u043E\u043A \u0456 \u043F\u0440\u043E\u0442\u0435\u0437\u0456\u0432." },
    { name: "\u0406\u043D\u0442\u0440\u0430\u043E\u0440\u0430\u043B\u044C\u043D\u0430 \u043A\u0430\u043C\u0435\u0440\u0430", gives: "\u0417\u0443\u0431 \u0437\u0431\u043B\u0438\u0437\u044C\u043A\u0430 \u043D\u0430 \u0435\u043A\u0440\u0430\u043D\u0456 \u043F\u0456\u0434 \u0447\u0430\u0441 \u043E\u0433\u043B\u044F\u0434\u0443." }
  ];
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "clinic", "class": "clinic" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container clinic__grid"> <div class="clinic__head"> <h2 class="section-title" data-reveal>Клініка і обладнання</h2> <p class="section-sub">Що ми бачимо до лікування.</p> </div> <div class="history"> <span class="history__line" data-reveal="line-y" aria-hidden="true"></span> <ol class="history__list" aria-label="Історія клініки"> ${history.map((h) => renderTemplate`<li class="history__item"> <span class="history__year">${h.year}</span> <span class="history__text">${h.text}</span> </li>`)} </ol> </div> <ol class="equip"> ${equipment.map((e, i) => renderTemplate`<li class="equip__item"> <span class="equip__num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span> <h3 class="equip__name">${e.name}</h3> <p class="equip__gives">${e.gives}</p> </li>`)} </ol> <figure class="clinic__photo"> ${renderComponent($$result2, "Picture", $$Picture, { "src": work, "formats": ["avif", "webp"], "widths": [480, 768, 1152], "sizes": "(min-width: 1024px) 50vw, 100vw", "alt": "\u041B\u0456\u043A\u0430\u0440 \u0456 \u0430\u0441\u0438\u0441\u0442\u0435\u043D\u0442\u043A\u0430 \u043F\u0456\u0434 \u0447\u0430\u0441 \u043F\u0440\u0438\u0439\u043E\u043C\u0443 \u0432 \u043A\u0430\u0431\u0456\u043D\u0435\u0442\u0456 \u043A\u043B\u0456\u043D\u0456\u043A\u0438", "loading": "lazy" })} <figcaption>Прийом у кабінеті на Червоної Калини, 64. ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456" }, { "default": ($$result3) => renderTemplate`Детальніше про клініку` })}</figcaption> </figure> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Clinic.astro", void 0);

const $$Insurance = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "insurance", "class": "insurance" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container insurance__grid"> <h2 class="insurance__title">Страхові програми</h2> <div class="insurance__body"> <p class="insurance__lead">Приймаємо пацієнтів за програмами 9 страхових компаній.</p> <ul class="insurers"> ${insurers.map((n) => renderTemplate`<li>${n}</li>`)} </ul> <p class="insurance__note">Чи покриває ваша програма лікування, уточніть за телефоном <a class="text-link"${addAttribute(clinic.phone.href, "href")}>${clinic.phone.text}</a>.</p> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456" }, { "default": ($$result3) => renderTemplate`Страхові програми докладно` })} </div> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Insurance.astro", void 0);

const $$Abroad = createComponent(($$result, $$props, $$slots) => {
  const steps = [
    "\u041F\u043B\u0430\u043D \u043B\u0456\u043A\u0443\u0432\u0430\u043D\u043D\u044F \u0434\u043E \u043F\u0440\u0438\u0457\u0437\u0434\u0443: \u0437\u0430 \u0432\u0430\u0448\u0438\u043C\u0438 \u0434\u0430\u0442\u0430\u043C\u0438 \u0442\u0430 \u0437\u043D\u0456\u043C\u043A\u0430\u043C\u0438.",
    "\u041A\u043E\u043E\u0440\u0434\u0438\u043D\u0430\u0442\u043E\u0440 \u043D\u0430 \u0437\u0432'\u044F\u0437\u043A\u0443 \u0432 \u043C\u0435\u0441\u0435\u043D\u0434\u0436\u0435\u0440\u0456.",
    "\u041E\u043D\u043B\u0430\u0439\u043D-\u0437\u043D\u0430\u0439\u043E\u043C\u0441\u0442\u0432\u043E \u0437 \u043B\u0456\u043A\u0430\u0440\u0435\u043C, 10\u201315 \u0445\u0432\u0438\u043B\u0438\u043D.",
    "\u041F\u0438\u0441\u044C\u043C\u043E\u0432\u0438\u0439 \u043F\u043B\u0430\u043D \u0437\u0430 \u0433\u043E\u0434\u0438\u043D\u0443 \u043F\u0456\u0441\u043B\u044F \u0434\u0456\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0438 \u043D\u0430 \u043C\u0456\u0441\u0446\u0456."
  ];
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "abroad", "class": "abroad" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container abroad__grid"> <div class="abroad__head"> <h2 class="section-title" data-reveal>Українцям за кордоном</h2> <p class="abroad__figure">70–80 км</p> <p class="abroad__figure-note">від кордону з Польщею. Діти й дорослі можуть лікуватися одночасно.</p> </div> <div class="abroad__body"> <ol class="steps"> ${steps.map((s, i) => renderTemplate`<li class="step"><span class="step__num" aria-hidden="true">${i + 1}</span><span>${s}</span></li>`)} </ol> <div class="abroad__channels"> <a class="btn btn--primary"${addAttribute(clinic.viber, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "viber" })}<span>Написати у Viber</span></a> <a class="btn btn--secondary"${addAttribute(`mailto:${clinic.email}`, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "mail" })}<span>${clinic.email}</span></a> </div> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456" }, { "default": ($$result3) => renderTemplate`Детальніше про програму` })} </div> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Abroad.astro", void 0);

const $$Contacts = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Section", $$Section, { "id": "contacts", "class": "contacts", "rec": "SEO-R008" }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="container contacts__grid"> <div class="contacts__place"> <h2 class="section-title" data-reveal>Контакти</h2> <address class="contacts__address"> <span class="contacts__street">${clinic.street}</span> <span class="contacts__city">${clinic.city}, ${clinic.district}</span> </address> <a class="btn btn--secondary"${addAttribute(clinic.map, "href")} target="_blank" rel="noopener">${renderComponent($$result2, "Icon", $$Icon, { "name": "map" })}<span>Відкрити карту</span></a> </div> <div class="contacts__info"> <div class="contacts__block"> <h3 class="contacts__label">Години роботи</h3> <p>Понеділок–субота 9:00–21:00</p> <p>Неділя: вихідний</p> <p>Невідкладна стоматологічна допомога</p> </div> <div class="contacts__block"> <h3 class="contacts__label">Консультація</h3> <p>500 грн; безкоштовно, якщо лікування почали в той самий візит.</p> </div> <div class="contacts__block"> <h3 class="contacts__label">Ми в соцмережах</h3> <p class="contacts__social"> <a class="text-link"${addAttribute(clinic.instagram, "href")} target="_blank" rel="noopener">Instagram</a> <a class="text-link"${addAttribute(clinic.facebookPage, "href")} target="_blank" rel="noopener">Facebook</a> </p> </div> </div> <div class="contacts__channels" data-rec="W-SP-R009"> <h3 class="contacts__label">Записатись</h3> <a class="channel channel--main"${addAttribute(clinic.phone.href, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "phone" })}<span><span class="channel__k">Мобільний, також Viber</span><span class="channel__v">${clinic.phone.text}</span></span></a> <a class="channel"${addAttribute(clinic.viber, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "viber" })}<span><span class="channel__k">Viber</span><span class="channel__v">Написати повідомлення</span></span></a> <a class="channel"${addAttribute(clinic.phoneCity.href, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "phone" })}<span><span class="channel__k">Міський</span><span class="channel__v">${clinic.phoneCity.text}</span></span></a> <a class="channel"${addAttribute(`mailto:${clinic.email}`, "href")}>${renderComponent($$result2, "Icon", $$Icon, { "name": "mail" })}<span><span class="channel__k">E-mail</span><span class="channel__v">${clinic.email}</span></span></a> </div> </div> ` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Contacts.astro", void 0);

const $$Footer = createComponent(($$result, $$props, $$slots) => {
  const pages = ["\u041F\u043E\u0441\u043B\u0443\u0433\u0438", "\u0426\u0456\u043D\u0438", "\u041B\u0456\u043A\u0430\u0440\u0456", "\u041F\u0440\u043E \u043A\u043B\u0456\u043D\u0456\u043A\u0443", "\u0421\u0442\u0440\u0430\u0445\u043E\u0432\u0456 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u0438", "\u0423\u043A\u0440\u0430\u0457\u043D\u0446\u044F\u043C \u0437\u0430 \u043A\u043E\u0440\u0434\u043E\u043D\u043E\u043C", "\u0416\u0443\u0440\u043D\u0430\u043B", "\u041F\u043E\u043B\u0456\u0442\u0438\u043A\u0430 \u043A\u043E\u043D\u0444\u0456\u0434\u0435\u043D\u0446\u0456\u0439\u043D\u043E\u0441\u0442\u0456"];
  return renderTemplate`${maybeRenderHead()}<footer class="site-footer field"> <div class="container footer__grid"> <div class="footer__col"> <p class="footer__name">Ліей-Дент</p> <p>Стоматологічна клініка<br>${clinic.city}, ${clinic.street}</p> <p>Пн–Сб 9:00–21:00, неділя вихідний</p> <p><a${addAttribute(clinic.phone.href, "href")}>${clinic.phone.text}</a><br><a${addAttribute(clinic.phoneCity.href, "href")}>${clinic.phoneCity.text}</a><br><a${addAttribute(`mailto:${clinic.email}`, "href")}>${clinic.email}</a></p> </div> <nav class="footer__col" aria-label="Сторінки сайту"> <p class="footer__label">Сторінки</p> <ul class="footer__pages"> ${pages.map((p) => renderTemplate`<li>${renderComponent($$result, "FutureLink", $$FutureLink, { "note": "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456", "class": "on-field" }, { "default": ($$result2) => renderTemplate`${p}` })}</li>`)} </ul> </nav> <div class="footer__col"> <p class="footer__label">Ми у соцмережах</p> <ul class="footer__social"> <li><a${addAttribute(clinic.instagram, "href")} target="_blank" rel="noopener">Instagram</a></li> <li><a${addAttribute(clinic.facebookPage, "href")} target="_blank" rel="noopener">Facebook: сторінка клініки</a></li> <li><a${addAttribute(clinic.facebook, "href")} target="_blank" rel="noopener">Facebook: профіль</a></li> </ul> <p class="footer__copy">© Ліей-Дент</p> </div> </div> </footer>`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/Footer.astro", void 0);

const $$CallBar = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${maybeRenderHead()}<div class="callbar" data-callbar data-rec="I-R01,W-SP-R009,G-R002"> <a class="btn btn--primary callbar__btn"${addAttribute(clinic.phone.href, "href")}>${renderComponent($$result, "Icon", $$Icon, { "name": "phone" })}<span>Подзвонити</span></a> <a class="btn btn--secondary callbar__btn"${addAttribute(clinic.viber, "href")}>${renderComponent($$result, "Icon", $$Icon, { "name": "viber" })}<span>Viber</span></a> </div> ${renderScript($$result, "C:/Users/aser1/Desktop/liej-dent/site/src/components/CallBar.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/components/CallBar.astro", void 0);

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Index = createComponent(($$result, $$props, $$slots) => {
  const title = "\u0421\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433\u0456\u044F \u0443 \u041B\u044C\u0432\u043E\u0432\u0456 \u043D\u0430 \u0421\u0438\u0445\u043E\u0432\u0456 \u2014 \u041B\u0456\u0435\u0439-\u0414\u0435\u043D\u0442, \u0437 1995 \u0440\u043E\u043A\u0443";
  const description = "\u0421\u0456\u043C\u0435\u0439\u043D\u0430 \u0441\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433\u0456\u044F \u043D\u0430 \u043F\u0440. \u0427\u0435\u0440\u0432\u043E\u043D\u043E\u0457 \u041A\u0430\u043B\u0438\u043D\u0438, 64: \u043B\u0456\u043A\u0443\u0432\u0430\u043D\u043D\u044F, \u0456\u043C\u043F\u043B\u0430\u043D\u0442\u0430\u0446\u0456\u044F \u0437 \u0433\u0430\u0440\u0430\u043D\u0442\u0456\u0454\u044E 15 \u0440\u043E\u043A\u0456\u0432, \u0432\u043B\u0430\u0441\u043D\u0438\u0439 3D \u041A\u0422. \u0426\u0456\u043D\u0438 \u043D\u0430 \u0441\u0430\u0439\u0442\u0456, \u0442\u0435\u043B. +38 098 034 49 93";
  const ld = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: clinic.name,
    description,
    foundingDate: "1995",
    telephone: [clinic.phone.e164, clinic.phoneCity.e164],
    email: clinic.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: clinic.street,
      addressLocality: clinic.city,
      addressCountry: "UA"
    },
    geo: { "@type": "GeoCoordinates", latitude: clinic.geo.lat, longitude: clinic.geo.lng },
    hasMap: clinic.map,
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "21:00"
    }],
    priceRange: "380\u201331 500 UAH",
    currenciesAccepted: "UAH",
    sameAs: [clinic.instagram, clinic.facebookPage, clinic.facebook],
    employee: [
      { "@type": "Person", name: "\u0425\u0456\u043C\u043A\u0430 \u0412\u043E\u043B\u043E\u0434\u0438\u043C\u0438\u0440 \u0417\u0435\u043D\u043E\u0432\u0456\u0439\u043E\u0432\u0438\u0447", jobTitle: "\u0417\u0430\u0441\u043D\u043E\u0432\u043D\u0438\u043A \u043A\u043B\u0456\u043D\u0456\u043A\u0438, \u0433\u043E\u043B\u043E\u0432\u043D\u0438\u0439 \u043B\u0456\u043A\u0430\u0440, \u0445\u0456\u0440\u0443\u0440\u0433-\u0456\u043C\u043F\u043B\u0430\u043D\u0442\u043E\u043B\u043E\u0433" },
      { "@type": "Person", name: "\u0420\u0443\u0434\u043D\u0456\u0446\u044C\u043A\u0430 \u041E\u043B\u044C\u0433\u0430 \u0411\u043E\u0433\u0434\u0430\u043D\u0456\u0432\u043D\u0430", jobTitle: "\u0414\u0438\u0442\u044F\u0447\u0438\u0439 \u0441\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433" },
      { "@type": "Person", name: "\u0427\u0443\u0445\u043D\u0456\u0446\u044C\u043A\u0430 \u041B\u0456\u043B\u0456\u044F \u0410\u043D\u0434\u0440\u0456\u0457\u0432\u043D\u0430", jobTitle: "\u0421\u0442\u043E\u043C\u0430\u0442\u043E\u043B\u043E\u0433-\u0442\u0435\u0440\u0430\u043F\u0435\u0432\u0442" },
      { "@type": "Person", name: "\u0413\u0440\u0438\u043D\u0435\u0447\u043A\u043E \u041E\u043B\u0435\u0441\u044F \u041E\u043B\u0435\u0433\u0456\u0432\u043D\u0430", jobTitle: "\u041B\u0456\u043A\u0430\u0440-\u043E\u0440\u0442\u043E\u0434\u043E\u043D\u0442" }
    ],
    makesOffer: implantBrands.filter((b) => b.stage1).map((b) => ({
      "@type": "Offer",
      name: `\u0406\u043C\u043F\u043B\u0430\u043D\u0442\u0430\u0446\u0456\u044F ${b.name}, I \u0435\u0442\u0430\u043F`,
      price: b.stage1.replace(/\s/g, ""),
      priceCurrency: "UAH"
    }))
  };
  return renderTemplate`${renderComponent($$result, "Base", $$Base, { "lang": "uk", "title": title, "description": description, "rec": "W-SP-R002,W-SP-R005,SEO-R001,G-R003" }, { "default": ($$result2) => renderTemplate`   ${renderComponent($$result2, "Hero", $$Hero, {})} ${renderComponent($$result2, "Services", $$Services, {})} ${renderComponent($$result2, "Implants", $$Implants, {})} ${renderComponent($$result2, "Doctors", $$Doctors, {})} ${renderComponent($$result2, "Clinic", $$Clinic, {})} ${renderComponent($$result2, "Insurance", $$Insurance, {})} ${renderComponent($$result2, "Abroad", $$Abroad, {})} ${renderComponent($$result2, "Contacts", $$Contacts, {})}   `, "footer": ($$result2) => renderTemplate`${renderComponent($$result2, "Footer", $$Footer, { "slot": "footer" })}${renderComponent($$result2, "CallBar", $$CallBar, { "slot": "footer" })}`, "head": ($$result2) => renderTemplate(_a || (_a = __template(['<script type="application/ld+json" data-rec="SEO-R008">', "<\/script>"])), unescapeHTML(JSON.stringify(ld))), "header": ($$result2) => renderTemplate`${renderComponent($$result2, "Header", $$Header, { "slot": "header" })}` })}`;
}, "C:/Users/aser1/Desktop/liej-dent/site/src/pages/index.astro", void 0);

const $$file = "C:/Users/aser1/Desktop/liej-dent/site/src/pages/index.astro";
const $$url = "/C:/Program Files/Git/veon-demo-liej-dent";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page as a, baseService as b, parseQuality as p };
