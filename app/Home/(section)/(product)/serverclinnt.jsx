"use client";

import { useLanguage } from "../../../i18n/LanguageProvider";
import ProductDetails from "./ProductDetails";

import red from "../../../images/man-red.png";
import blue from "../../../images/man-blue.png";
import white from "../../../images/man-white.png";
import black from "../../../images/man-black.png";
import olive from "../../../images/man-olive.png";

const productImages = [
  {
    key: "white",
    name: "White",
    src: white,
    swatch: "#E5E7EB",
    titleKey: "White",
  },
  {
    key: "red",
    name: "Red",
    src: red,
    swatch: "#B91C1C",
    titleKey: "Red",
  },
  {
    key: "blue",
    name: "Blue",
    src: blue,
    swatch: "#7AA6D6",
    titleKey: "Blue",
  },
  {
    key: "olive",
    name: "Olive",
    src: olive,
    swatch: "#8B7A3A",
    titleKey: "Olive",
  },
  {
    key: "black",
    name: "Black",
    src: black,
    swatch: "#52525B",
    titleKey: "Black",
  },
];

export default function ServerClinnt() {
  const { t } = useLanguage();
  const images = productImages.map((img) => ({ ...img, name: t(`shop.color${img.titleKey}`), title: `${t("shop.titlePrefix")} ${t(`shop.color${img.titleKey}`)}` }));
  return (
    <ProductDetails
      productImages={images}
      price={300}
      oldPrice={360}
      category={t("shop.categoryTshirt")}
      taxNote={t("shop.taxNote")}
      description={t("shop.productDesc")}
      iconColor="#BE968E"
      typeOptions={["Cotton", "Polyester", "Silk"]}
      sizeOptions={["L", "M", "S"]}
    />
  );
}
