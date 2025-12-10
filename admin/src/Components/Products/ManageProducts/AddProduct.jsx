// AddProduct.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./AddProduct.css";
import { useStore } from "../../context/Store";

export default function AddProduct({
  editingProduct = null,
  onSuccess = null,
}) {
  // STEP + UI
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const { API_BASE_URL } = useStore();
  const [category, setCategory] = useState("Beauty");

  // Basic fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [stock, setStock] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [rating, setRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const fixedCategories = ["Beauty", "Fitness", "Health", "Grocery", "Other"];
  const [customCategories, setCustomCategories] = useState([]);
  const [customCategoryId, setCustomCategoryId] = useState(null);
  const [customCategoryName, setCustomCategoryName] = useState("");

  // Product content skeleton
  const emptySectionItem = { title: "", description: "", image: "" };
  const [productContent, setProductContent] = useState({
    whatsInside: [{ ...emptySectionItem }],
    qualityPromise: [{ ...emptySectionItem }],
    madeFor: [{ ...emptySectionItem }],
    comparisonTable: {
      title: "Why Choose Our Product?",
      ourBrand: { title: "Our Brand", image: "" },
      otherBrand: { title: "Other Brand", image: "" },
      features: [
        {
          icon: "",
          name: "",
          ourBrand: { text: "", status: "tick" },
          otherBrand: { text: "", status: "cross" },
        },
      ],
    },
  });

  // How to consume
  const [howToConsume, setHowToConsume] = useState({
    howToConsume: "",
    whenToConsume: "",
    specifications: [{ name: "", value: "" }],
  });

  // Benefits & certificates arrays (basic data)
  const [benefits, setBenefits] = useState([
    { title: "", description: "", image: "" },
  ]);
  const [certificates, setCertificates] = useState([
    { title: "", description: "", image: "" },
  ]);

  // MEDIA state: arrays of "items" which may be existing or newly added file
  // item: { id, src, file?, existing?: boolean, path? }
  const [bannerItems, setBannerItems] = useState([]); // bannerImages
  const [galleryItems, setGalleryItems] = useState([]); // mediaGallery
  const [videoItems, setVideoItems] = useState([]); // videos

  // benefit / certificate image items (parallel to benefits/certificates where applicable)
  const [benefitImageItems, setBenefitImageItems] = useState([]); // items per benefit index
  const [certificateImageItems, setCertificateImageItems] = useState([]);

  // comparison icons + brand logos
  const [comparisonFeatureIconItems, setComparisonFeatureIconItems] = useState(
    []
  );
  const [comparisonBrandLogoItems, setComparisonBrandLogoItems] = useState([]);

  // productContent section file arrays (only store newly added files here; existing images are in productContent items)
  const [whatsInsideFiles, setWhatsInsideFiles] = useState([]);
  const [qualityPromiseFiles, setQualityPromiseFiles] = useState([]);
  const [madeForFiles, setMadeForFiles] = useState([]);

  // Tracks removed existing images (Option A - simple remove instantly)
  const [removedBannerImages, setRemovedBannerImages] = useState([]);
  const [removedMediaGallery, setRemovedMediaGallery] = useState([]);
  const [removedVideos, setRemovedVideos] = useState([]);
  const [removedBenefitImages, setRemovedBenefitImages] = useState([]);
  const [removedCertificateImages, setRemovedCertificateImages] = useState([]);
  const [removedWhatsInsideImages, setRemovedWhatsInsideImages] = useState([]);
  const [removedQualityPromiseImages, setRemovedQualityPromiseImages] =
    useState([]);
  const [removedMadeForImages, setRemovedMadeForImages] = useState([]);
  const [removedComparisonFeatureIcons, setRemovedComparisonFeatureIcons] =
    useState([]);
  const [removedComparisonBrandLogos, setRemovedComparisonBrandLogos] =
    useState([]);

  // helper: convert File to dataURL
  const fileToDataUrl = (file) =>
    new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = (e) => res(e.target.result);
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });

  // Reset form
  function resetForm() {
    setStep(1);
    setTitle("");
    setDescription("");
    setOriginalPrice(0);
    setCurrentPrice(0);
    setDiscountPercent(0);
    setStock(0);
    setIsVisible(true);
    setRating(0);
    setReviewCount(0);

    setProductContent({
      whatsInside: [{ ...emptySectionItem }],
      qualityPromise: [{ ...emptySectionItem }],
      madeFor: [{ ...emptySectionItem }],
      comparisonTable: {
        title: "Why Choose Our Product?",
        ourBrand: { title: "Our Brand", image: "" },
        otherBrand: { title: "Other Brand", image: "" },
        features: [
          {
            icon: "",
            name: "",
            ourBrand: { text: "", status: "tick" },
            otherBrand: { text: "", status: "cross" },
          },
        ],
      },
    });

    setHowToConsume({
      howToConsume: "",
      whenToConsume: "",
      specifications: [{ name: "", value: "" }],
    });

    setBenefits([{ title: "", description: "", image: "" }]);
    setCertificates([{ title: "", description: "", image: "" }]);

    setBannerItems([]);
    setGalleryItems([]);
    setVideoItems([]);
    setBenefitImageItems([]);
    setCertificateImageItems([]);
    setComparisonFeatureIconItems([]);
    setComparisonBrandLogoItems([]);

    setWhatsInsideFiles([]);
    setQualityPromiseFiles([]);
    setMadeForFiles([]);

    setRemovedBannerImages([]);
    setRemovedMediaGallery([]);
    setRemovedVideos([]);
    setRemovedBenefitImages([]);
    setRemovedCertificateImages([]);
    setRemovedWhatsInsideImages([]);
    setRemovedQualityPromiseImages([]);
    setRemovedMadeForImages([]);
    setRemovedComparisonFeatureIcons([]);
    setRemovedComparisonBrandLogos([]);
  }

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/categories`)
      .then((res) => setCustomCategories(res.data))
      .catch(() => setCustomCategories([]));
  }, []);

  // Load editingProduct when provided
  useEffect(() => {
    if (!editingProduct) {
      resetForm();
      return;
    }

    setStep(1);
    setTitle(editingProduct.title || "");
    setDescription(editingProduct.description || "");
    setOriginalPrice(editingProduct.originalPrice ?? 0);
    setCurrentPrice(editingProduct.currentPrice ?? 0);
    setDiscountPercent(editingProduct.discountPercent ?? 0);
    setStock(editingProduct.stock ?? 0);
    setIsVisible(editingProduct.isVisible ?? true);
    setRating(editingProduct.rating ?? 0);
    setReviewCount(editingProduct.reviewCount ?? 0);

    // ========================
    // ❤️ FIX CATEGORY DISPLAY HERE
    // ========================
    if (editingProduct.customCategory) {
      // Custom category mode
      const cat = customCategories.find(
        (x) => x._id === editingProduct.customCategory
      );

      setCustomCategoryId(editingProduct.customCategory);
      setCustomCategoryName(cat ? cat.name : "");
      setCategory(""); // clear fixed category
    } else {
      // Fixed category mode
      setCategory(editingProduct.category);
      setCustomCategoryId("");
      setCustomCategoryName("");
    }

    // ========================
    // BENEFITS & CERTIFICATES
    // ========================
    setBenefits(
      editingProduct.benefits && editingProduct.benefits.length
        ? editingProduct.benefits.map((b) => ({
            title: b.title || "",
            description: b.description || "",
            image: b.image || "",
          }))
        : [{ title: "", description: "", image: "" }]
    );

    setCertificates(
      editingProduct.certificates && editingProduct.certificates.length
        ? editingProduct.certificates.map((c) => ({
            title: c.title || "",
            description: c.description || "",
            image: c.image || "",
          }))
        : [{ title: "", description: "", image: "" }]
    );

    // ========================
    // PRODUCT CONTENT
    // ========================
    setProductContent(
      editingProduct.productContent || {
        whatsInside: [{ ...emptySectionItem }],
        qualityPromise: [{ ...emptySectionItem }],
        madeFor: [{ ...emptySectionItem }],
        comparisonTable: {
          title: "Why Choose Our Product?",
          ourBrand: { title: "Our Brand", image: "" },
          otherBrand: { title: "Other Brand", image: "" },
          features: [
            {
              icon: "",
              name: "",
              ourBrand: { text: "", status: "tick" },
              otherBrand: { text: "", status: "cross" },
            },
          ],
        },
      }
    );

    // ========================
    // HOW TO CONSUME
    // ========================
    setHowToConsume(
      editingProduct.howToConsume || {
        howToConsume: "",
        whenToConsume: "",
        specifications: [{ name: "", value: "" }],
      }
    );

    // ========================
    // EXISTING MEDIA MAPPER
    // ========================
    const mk = (arr = []) =>
      (arr || []).map((p, i) => ({
        id: `e-${i}-${p}`,
        src: p,
        existing: true,
        path: p,
      }));

    setBannerItems(mk(editingProduct.bannerImages));
    setGalleryItems(mk(editingProduct.mediaGallery));
    setVideoItems(mk(editingProduct.videos));

    // benefit & cert items
    const bImgs = (editingProduct.benefits || []).map((b, i) => ({
      id: `b-${i}`,
      src: b.image || "",
      existing: !!b.image,
      path: b.image || "",
    }));
    setBenefitImageItems(bImgs);

    const cImgs = (editingProduct.certificates || []).map((c, i) => ({
      id: `c-${i}`,
      src: c.image || "",
      existing: !!c.image,
      path: c.image || "",
    }));
    setCertificateImageItems(cImgs);

    // comparison icons
    const compIcons = (
      editingProduct.productContent?.comparisonTable?.features || []
    ).map((f, i) => ({
      id: `ci-${i}`,
      src: f.icon || "",
      existing: !!f.icon,
      path: f.icon || "",
    }));
    setComparisonFeatureIconItems(compIcons);

    // comparison logos
    const compLogos = [];
    if (editingProduct.productContent?.comparisonTable?.ourBrand?.image)
      compLogos.push({
        id: "ob",
        src: editingProduct.productContent.comparisonTable.ourBrand.image,
        existing: true,
        path: editingProduct.productContent.comparisonTable.ourBrand.image,
      });
    if (editingProduct.productContent?.comparisonTable?.otherBrand?.image)
      compLogos.push({
        id: "ot",
        src: editingProduct.productContent.comparisonTable.otherBrand.image,
        existing: true,
        path: editingProduct.productContent.comparisonTable.otherBrand.image,
      });

    setComparisonBrandLogoItems(compLogos);

    // reset removed markers
    setRemovedBannerImages([]);
    setRemovedMediaGallery([]);
    setRemovedVideos([]);
    setRemovedBenefitImages([]);
    setRemovedCertificateImages([]);
    setRemovedWhatsInsideImages([]);
    setRemovedQualityPromiseImages([]);
    setRemovedMadeForImages([]);
    setRemovedComparisonFeatureIcons([]);
    setRemovedComparisonBrandLogos([]);
  }, [editingProduct, customCategories]);

  // Generic add files -> converts to {id, src(dataURL), file, existing:false}
  const handleFilesAdd = async (fileList, setter) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    const previews = await Promise.all(arr.map((f) => fileToDataUrl(f)));
    const newItems = arr.map((f, i) => ({
      id: `n-${Date.now()}-${i}`,
      src: previews[i],
      file: f,
      existing: false,
    }));
    setter((prev) => [...prev, ...newItems]);
  };

  // specific handlers
  const onBannerSelect = (e) => handleFilesAdd(e.target.files, setBannerItems);
  const onGallerySelect = (e) =>
    handleFilesAdd(e.target.files, setGalleryItems);
  const onVideoSelect = (e) => handleFilesAdd(e.target.files, setVideoItems);

  // benefit/cert single file per index
  const onBenefitImageSelect = async (e, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataUrl(file);
    setBenefitImageItems((prev) => {
      const copy = [...prev];
      copy[idx] = {
        id: `bnf-${Date.now()}-${idx}`,
        src,
        file,
        existing: false,
      };
      return copy;
    });
    setBenefits((prev) => {
      const c = [...prev];
      c[idx] = { ...c[idx], image: src };
      return c;
    });
  };
  const onCertificateImageSelect = async (e, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataUrl(file);
    setCertificateImageItems((prev) => {
      const copy = [...prev];
      copy[idx] = {
        id: `cert-${Date.now()}-${idx}`,
        src,
        file,
        existing: false,
      };
      return copy;
    });
    setCertificates((prev) => {
      const c = [...prev];
      c[idx] = { ...c[idx], image: src };
      return c;
    });
  };

  // productContent section file select (single)
  const onSectionFileSelect = async (e, section, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataUrl(file);
    if (section === "whatsInside") {
      setWhatsInsideFiles((prev) => {
        const c = [...prev];
        c[idx] = file;
        return c;
      });
    } else if (section === "qualityPromise") {
      setQualityPromiseFiles((prev) => {
        const c = [...prev];
        c[idx] = file;
        return c;
      });
    } else if (section === "madeFor") {
      setMadeForFiles((prev) => {
        const c = [...prev];
        c[idx] = file;
        return c;
      });
    }
    setProductContent((prev) => {
      const cp = { ...prev };
      cp[section] = cp[section].map((it, i) =>
        i === idx ? { ...it, image: src } : it
      );
      return cp;
    });
  };

  // comparison icons/logos
  const onComparisonIconSelect = async (e, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataUrl(file);
    setComparisonFeatureIconItems((prev) => {
      const c = [...prev];
      c[idx] = { id: `cfi-${Date.now()}-${idx}`, src, file, existing: false };
      return c;
    });
    setProductContent((prev) => {
      const cp = { ...prev };
      cp.comparisonTable.features = cp.comparisonTable.features.map((f, i) =>
        i === idx ? { ...f, icon: src } : f
      );
      return cp;
    });
  };
  const onComparisonBrandLogoSelect = async (e, idx) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataUrl(file);
    setComparisonBrandLogoItems((prev) => {
      const copy = [...prev];
      copy[idx] = {
        id: `cbl-${Date.now()}-${idx}`,
        src,
        file,
        existing: false,
      };
      return copy;
    });
    setProductContent((prev) => {
      const cp = { ...prev };
      if (idx === 0)
        cp.comparisonTable.ourBrand = {
          ...cp.comparisonTable.ourBrand,
          image: src,
        };
      else
        cp.comparisonTable.otherBrand = {
          ...cp.comparisonTable.otherBrand,
          image: src,
        };
      return cp;
    });
  };

  // Remove handlers (Option A: remove instantly)
  // Generic remove for item arrays
  const removeItemFromArray = (item, setter, removedSetter) => {
    setter((prev) => prev.filter((i) => i.id !== item.id));
    if (item?.existing && item.path) {
      removedSetter((prev) => [...prev, item.path]);
    }
  };

  // group-specific remove wrappers
  const removeBannerItem = (it) =>
    removeItemFromArray(it, setBannerItems, setRemovedBannerImages);
  const removeGalleryItem = (it) =>
    removeItemFromArray(it, setGalleryItems, setRemovedMediaGallery);
  const removeVideoItem = (it) =>
    removeItemFromArray(it, setVideoItems, setRemovedVideos);

  const removeBenefitImageItem = (item, idx) => {
    setBenefitImageItems((prev) => prev.filter((it) => it?.id !== item?.id));
    if (item?.existing && item.path)
      setRemovedBenefitImages((prev) => [...prev, item.path]);
    setBenefits((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, image: "" } : b))
    );
  };
  const removeCertificateImageItem = (item, idx) => {
    setCertificateImageItems((prev) =>
      prev.filter((it) => it?.id !== item?.id)
    );
    if (item?.existing && item.path)
      setRemovedCertificateImages((prev) => [...prev, item.path]);
    setCertificates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, image: "" } : c))
    );
  };

  const removeWhatsInsideImage = (item, idx) => {
    if (item?.existing && item.path)
      setRemovedWhatsInsideImages((prev) => [...prev, item.path]);
    setWhatsInsideFiles((prev) => prev.filter((_, i) => i !== idx));
    setProductContent((prev) => ({
      ...prev,
      whatsInside: prev.whatsInside.map((it, i) =>
        i === idx ? { ...it, image: "" } : it
      ),
    }));
  };
  const removeQualityPromiseImage = (item, idx) => {
    if (item?.existing && item.path)
      setRemovedQualityPromiseImages((prev) => [...prev, item.path]);
    setQualityPromiseFiles((prev) => prev.filter((_, i) => i !== idx));
    setProductContent((prev) => ({
      ...prev,
      qualityPromise: prev.qualityPromise.map((it, i) =>
        i === idx ? { ...it, image: "" } : it
      ),
    }));
  };
  const removeMadeForImage = (item, idx) => {
    if (item?.existing && item.path)
      setRemovedMadeForImages((prev) => [...prev, item.path]);
    setMadeForFiles((prev) => prev.filter((_, i) => i !== idx));
    setProductContent((prev) => ({
      ...prev,
      madeFor: prev.madeFor.map((it, i) =>
        i === idx ? { ...it, image: "" } : it
      ),
    }));
  };

  const removeComparisonFeatureIcon = (item, idx) => {
    setComparisonFeatureIconItems((prev) =>
      prev.filter((it) => it?.id !== item?.id)
    );
    if (item?.existing && item.path)
      setRemovedComparisonFeatureIcons((prev) => [...prev, item.path]);
    setProductContent((prev) => ({
      ...prev,
      comparisonTable: {
        ...prev.comparisonTable,
        features: prev.comparisonTable.features.map((f, i) =>
          i === idx ? { ...f, icon: "" } : f
        ),
      },
    }));
  };
  const removeComparisonBrandLogo = (item, idx) => {
    setComparisonBrandLogoItems((prev) => prev.filter((it, i) => i !== idx));
    if (item?.existing && item.path)
      setRemovedComparisonBrandLogos((prev) => [...prev, item.path]);
    setProductContent((prev) => {
      const cp = { ...prev };
      if (idx === 0) cp.comparisonTable.ourBrand.image = "";
      else cp.comparisonTable.otherBrand.image = "";
      return cp;
    });
  };

  // Dynamic arrays helpers for benefits / certificates / productContent features
  const addBenefit = () => {
    setBenefits((prev) => [...prev, { title: "", description: "", image: "" }]);
    setBenefitImageItems((prev) => [...prev, null]);
  };
  const removeBenefit = (i) => {
    setBenefits((prev) => prev.filter((_, idx) => idx !== i));
    setBenefitImageItems((prev) => prev.filter((_, idx) => idx !== i));
  };
  const updateBenefit = (i, key, val) =>
    setBenefits((prev) => {
      const c = [...prev];
      c[i] = { ...c[i], [key]: val };
      return c;
    });

  const addCertificate = () => {
    setCertificates((prev) => [
      ...prev,
      { title: "", description: "", image: "" },
    ]);
    setCertificateImageItems((prev) => [...prev, null]);
  };
  const removeCertificate = (i) => {
    setCertificates((prev) => prev.filter((_, idx) => idx !== i));
    setCertificateImageItems((prev) => prev.filter((_, idx) => idx !== i));
  };
  const updateCertificate = (i, key, val) =>
    setCertificates((prev) => {
      const c = [...prev];
      c[i] = { ...c[i], [key]: val };
      return c;
    });

  const addSectionItem = (section) =>
    setProductContent((prev) => ({
      ...prev,
      [section]: [...prev[section], { ...emptySectionItem }],
    }));
  const removeSectionItem = (section, idx) =>
    setProductContent((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== idx),
    }));

  const addComparisonFeature = () =>
    setProductContent((prev) => ({
      ...prev,
      comparisonTable: {
        ...prev.comparisonTable,
        features: [
          ...prev.comparisonTable.features,
          {
            icon: "",
            name: "",
            ourBrand: { text: "", status: "tick" },
            otherBrand: { text: "", status: "cross" },
          },
        ],
      },
    }));
  const removeComparisonFeature = (idx) => {
    const existingIconPath =
      productContent.comparisonTable?.features?.[idx]?.icon;
    if (existingIconPath)
      setRemovedComparisonFeatureIcons((prev) => [...prev, existingIconPath]);
    setProductContent((prev) => ({
      ...prev,
      comparisonTable: {
        ...prev.comparisonTable,
        features: prev.comparisonTable.features.filter((_, i) => i !== idx),
      },
    }));
    setComparisonFeatureIconItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // HowToConsume helpers
  const addSpecification = () =>
    setHowToConsume((prev) => ({
      ...prev,
      specifications: [...(prev.specifications || []), { name: "", value: "" }],
    }));
  const updateSpecification = (idx, key, val) =>
    setHowToConsume((prev) => ({
      ...prev,
      specifications: prev.specifications.map((s, i) =>
        i === idx ? { ...s, [key]: val } : s
      ),
    }));
  const removeSpecification = (idx) =>
    setHowToConsume((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== idx),
    }));

  // Step navigation
  const canNext = () => {
    if (step === 1) return title.trim() && description.trim();
    return true;
  };
  const goNext = () => {
    if (!canNext()) {
      setToast("Please fill required fields");
      setTimeout(() => setToast(null), 2000);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };
  const goPrev = () => setStep((s) => Math.max(1, s - 1));

  // SUBMIT (create/update)
  const submitProduct = async () => {
    try {
      setLoading(true);
      const fd = new FormData();

      fd.append("title", title);
      fd.append("description", description);
      fd.append("originalPrice", Number(originalPrice));
      fd.append("currentPrice", Number(currentPrice));
      fd.append("discountPercent", Number(discountPercent));
      fd.append("stock", Number(stock));
      fd.append("isVisible", isVisible);
      fd.append("rating", Number(rating));
      fd.append("reviewCount", Number(reviewCount));
      fd.append("customCategory", customCategoryId || "");
      fd.append(
        "categorySlug",
        (customCategoryName || category).toLowerCase().replace(/\s+/g, "-")
      );

      // 🔥 REQUIRED LINE 🔥
      fd.append("category", customCategoryName ? "" : category);

      // Attach new files
      bannerItems
        .filter((i) => i.file)
        .forEach((fi) => fd.append("bannerImages", fi.file));
      galleryItems
        .filter((i) => i.file)
        .forEach((fi) => fd.append("mediaGallery", fi.file));
      videoItems
        .filter((i) => i.file)
        .forEach((fi) => fd.append("videos", fi.file));

      benefitImageItems
        .filter((i) => i && i.file)
        .forEach((fi) => fd.append("benefitImages", fi.file));
      certificateImageItems
        .filter((i) => i && i.file)
        .forEach((fi) => fd.append("certificateImages", fi.file));

      comparisonFeatureIconItems
        .filter((i) => i && i.file)
        .forEach((fi) => fd.append("comparisonFeatureIcons", fi.file));
      comparisonBrandLogoItems
        .filter((i) => i && i.file)
        .forEach((fi) => fd.append("comparisonBrandLogos", fi.file));

      whatsInsideFiles
        .filter(Boolean)
        .forEach((f) => fd.append("whatsInside", f));
      qualityPromiseFiles
        .filter(Boolean)
        .forEach((f) => fd.append("qualityPromise", f));
      madeForFiles.filter(Boolean).forEach((f) => fd.append("madeFor", f));

      // JSON structured payloads
      fd.append("benefits", JSON.stringify(benefits));
      fd.append("certificates", JSON.stringify(certificates));
      fd.append("customerReviews", JSON.stringify([]));
      fd.append("productContent", JSON.stringify(productContent));
      fd.append("howToConsume", JSON.stringify(howToConsume));

      // Send arrays of existing items so backend knows which to keep
      const existingBanner = bannerItems
        .filter((i) => i.existing)
        .map((i) => i.path || i.src || i.src);
      const existingGallery = galleryItems
        .filter((i) => i.existing)
        .map((i) => i.path || i.src);
      const existingVideos = videoItems
        .filter((i) => i.existing)
        .map((i) => i.path || i.src);

      fd.append("existingBannerImages", JSON.stringify(existingBanner));
      fd.append("existingMediaGallery", JSON.stringify(existingGallery));
      fd.append("existingVideos", JSON.stringify(existingVideos));

      // Also existing benefit/cert images (frontend includes in benefits/certificates .image but backend expects these arrays optionally)
      fd.append(
        "existingBenefitImages",
        JSON.stringify(
          benefitImageItems.filter((i) => i && i.existing).map((i) => i.path)
        )
      );
      fd.append(
        "existingCertificateImages",
        JSON.stringify(
          certificateImageItems
            .filter((i) => i && i.existing)
            .map((i) => i.path)
        )
      );

      // Send removed lists so backend can delete files
      fd.append("removedBannerImages", JSON.stringify(removedBannerImages));
      fd.append("removedMediaGallery", JSON.stringify(removedMediaGallery));
      fd.append("removedVideos", JSON.stringify(removedVideos));
      fd.append("removedBenefitImages", JSON.stringify(removedBenefitImages));
      fd.append(
        "removedCertificateImages",
        JSON.stringify(removedCertificateImages)
      );
      fd.append(
        "removedWhatsInsideImages",
        JSON.stringify(removedWhatsInsideImages)
      );
      fd.append(
        "removedQualityPromiseImages",
        JSON.stringify(removedQualityPromiseImages)
      );
      fd.append("removedMadeForImages", JSON.stringify(removedMadeForImages));
      fd.append(
        "removedComparisonFeatureIcons",
        JSON.stringify(removedComparisonFeatureIcons)
      );
      fd.append(
        "removedComparisonBrandLogos",
        JSON.stringify(removedComparisonBrandLogos)
      );

      let resp;
      if (editingProduct) {
        resp = await axios.put(
          `${API_BASE_URL}/api/products/${editingProduct.id}`,
          fd,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setToast("Product updated");
      } else {
        resp = await axios.post(`${API_BASE_URL}/api/products`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setToast("Product created");
      }

      setTimeout(() => setToast(null), 2500);
      if (onSuccess) onSuccess();

      if (!editingProduct) resetForm();
    } catch (err) {
      console.error(err);
      setToast(
        err?.response?.data?.message || "Error creating/updating product"
      );
      setTimeout(() => setToast(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Small UI subcomponent: step header
  const StepHeader = () => (
    <div className="ap-step-header">
      <div className="ap-steps">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`ap-step ${n === step ? "active" : ""}`}
            onClick={() => setStep(n)}
          >
            <div className="ap-step-number">{n}</div>
            <div className="ap-step-label">
              {["Basic", "Media", "Benefits", "Content", "Consume"][n - 1]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Render
  return (
    <div className="ap-root">
      <div className="ap-card">
        <h2 className="ap-title">
          {editingProduct
            ? `Edit Product — ${editingProduct.title}`
            : "Create Product — Multi-step Wizard"}
        </h2>
        <StepHeader />

        <div className="ap-body">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="ap-step-box">
              <label className="ap-label">Title *</label>
              <input
                className="ap-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Product title"
              />

              <label className="ap-label">Description *</label>
              <textarea
                className="ap-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product description"
              />
              <label className="ap-label">Category *</label>
              <select
                className="ap-input"
                value={customCategoryName || category}
                onChange={(e) => {
                  const selectedValue = e.target.value;
                  const selectedCategory = customCategories.find(
                    (x) => x.name === selectedValue
                  );

                  if (selectedCategory) {
                    setCustomCategoryId(selectedCategory._id);
                    setCustomCategoryName(selectedCategory.name);

                    ("");
                  } else {
                    setCustomCategoryId("");
                    setCustomCategoryName("");
                    setCategory(selectedValue);
                  }
                }}
              >
                {/* FIXED CATEGORIES */}
                {fixedCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}

                {/* SEPARATOR */}
                {customCategories.length > 0 && (
                  <option disabled value="">
                    -- Custom Categories --
                  </option>
                )}

                {/* DYNAMIC CATEGORIES */}
                {customCategories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="ap-row">
                <div>
                  <label className="ap-label">Original Price</label>
                  <input
                    type="number"
                    className="ap-input"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="ap-label">Current Price</label>
                  <input
                    type="number"
                    className="ap-input"
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="ap-label">Discount %</label>
                  <input
                    type="number"
                    className="ap-input"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                  />
                </div>
              </div>

              <div className="ap-row">
                <div>
                  <label className="ap-label">Stock</label>
                  <input
                    type="number"
                    className="ap-input"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </div>
                <div>
                  <label className="ap-label">Visible</label>
                  <select
                    className="ap-input"
                    value={isVisible}
                    onChange={(e) => setIsVisible(e.target.value === "true")}
                  >
                    <option value={true}>Yes</option>
                    <option value={false}>No</option>
                  </select>
                </div>
                <div>
                  <label className="ap-label">Rating</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    className="ap-input"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Media */}
          {step === 2 && (
            <div className="ap-step-box">
              <div className="ap-drop-row">
                {/* Banner */}
                <div className="ap-dropzone">
                  <p className="ap-drop-h">Banner Images (drag / add)</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onBannerSelect}
                  />
                  <div className="ap-previews">
                    {bannerItems.map((it) => (
                      <div key={it.id} className="ap-preview-item">
                        {it.src ? (
                          <img
                            src={
                              it.existing ? `${API_BASE_URL}${it.src}` : it.src
                            }
                            alt="banner"
                            className="ap-preview-img"
                          />
                        ) : (
                          <div className="ap-preview-placeholder">No image</div>
                        )}
                        <button
                          className="ap-preview-remove"
                          title="Remove"
                          onClick={() => removeBannerItem(it)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gallery */}
                <div className="ap-dropzone">
                  <p className="ap-drop-h">Gallery Images</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onGallerySelect}
                  />
                  <div className="ap-previews">
                    {galleryItems.map((it) => (
                      <div key={it.id} className="ap-preview-item">
                        {it.src ? (
                          <img
                            src={
                              it.existing ? `${API_BASE_URL}${it.src}` : it.src
                            }
                            alt="g"
                            className="ap-preview-img"
                          />
                        ) : (
                          <div className="ap-preview-placeholder">No</div>
                        )}
                        <button
                          className="ap-preview-remove"
                          title="Remove"
                          onClick={() => removeGalleryItem(it)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Videos */}
                <div className="ap-dropzone">
                  <p className="ap-drop-h">Videos (mp4/webm) or images</p>
                  <input
                    type="file"
                    accept="video/*,image/*"
                    multiple
                    onChange={onVideoSelect}
                  />
                  <div className="ap-previews">
                    {videoItems.map((it) => (
                      <div key={it.id} className="ap-preview-item">
                        {it.src ? (
                          it.existing &&
                          /\.(mp4|webm|ogg)$/i.test(it.path || it.src) ? (
                            <video
                              controls
                              className="ap-preview-img"
                              src={`${API_BASE_URL}${it.src}`}
                            />
                          ) : !it.existing &&
                            it.file &&
                            it.file.type.startsWith("video/") ? (
                            <video
                              controls
                              className="ap-preview-img"
                              src={it.src}
                            />
                          ) : (
                            <img
                              src={
                                it.existing
                                  ? `${API_BASE_URL}${it.src}`
                                  : it.src
                              }
                              alt="vid"
                              className="ap-preview-img"
                            />
                          )
                        ) : (
                          <div className="ap-preview-placeholder">No</div>
                        )}
                        <button
                          className="ap-preview-remove"
                          title="Remove"
                          onClick={() => removeVideoItem(it)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Benefits & Certificates */}
          {/* STEP 3: Benefits & Certificates */}
          {step === 3 && (
            <div className="ap-step-box">
              <h3>Benefits</h3>
              {benefits.map((b, i) => (
                <div className="ap-card-mini" key={i}>
                  <input
                    className="ap-input"
                    placeholder="Benefit title"
                    value={b.title}
                    onChange={(e) => updateBenefit(i, "title", e.target.value)}
                  />

                  <textarea
                    className="ap-textarea"
                    placeholder="Benefit description"
                    value={b.description}
                    onChange={(e) =>
                      updateBenefit(i, "description", e.target.value)
                    }
                  />

                  <div className="ap-inline">
                    {/* Upload */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onBenefitImageSelect(e, i)}
                    />

                    {/* Preview (NEW file OR existing) */}
                    {benefitImageItems[i] && benefitImageItems[i].src ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            benefitImageItems[i].existing
                              ? `${API_BASE_URL}/uploads/${benefitImageItems[i].src}`
                              : benefitImageItems[i].src
                          }
                          className="ap-thumb"
                          alt="benefit"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() =>
                            removeBenefitImageItem(benefitImageItems[i], i)
                          }
                        >
                          ×
                        </button>
                      </div>
                    ) : null}

                    <button
                      className="ap-btn-danger"
                      onClick={() => removeBenefit(i)}
                    >
                      Remove benefit
                    </button>
                  </div>
                </div>
              ))}
              <button className="ap-btn" onClick={addBenefit}>
                Add Benefit
              </button>

              {/* -------- CERTIFICATES -------- */}
              <h3 style={{ marginTop: 20 }}>Certificates</h3>
              {certificates.map((c, i) => (
                <div className="ap-card-mini" key={i}>
                  <input
                    className="ap-input"
                    placeholder="Certificate title"
                    value={c.title}
                    onChange={(e) =>
                      updateCertificate(i, "title", e.target.value)
                    }
                  />

                  <textarea
                    className="ap-textarea"
                    placeholder="Certificate description"
                    value={c.description}
                    onChange={(e) =>
                      updateCertificate(i, "description", e.target.value)
                    }
                  />

                  <div className="ap-inline">
                    {/* Upload */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onCertificateImageSelect(e, i)}
                    />

                    {/* Preview */}
                    {certificateImageItems[i] &&
                    certificateImageItems[i].src ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            certificateImageItems[i].existing
                              ? `${API_BASE_URL}/uploads/${certificateImageItems[i].src}`
                              : certificateImageItems[i].src
                          }
                          className="ap-thumb"
                          alt="cert"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() =>
                            removeCertificateImageItem(
                              certificateImageItems[i],
                              i
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                    ) : null}

                    <button
                      className="ap-btn-danger"
                      onClick={() => removeCertificate(i)}
                    >
                      Remove certificate
                    </button>
                  </div>
                </div>
              ))}
              <button className="ap-btn" onClick={addCertificate}>
                Add Certificate
              </button>
            </div>
          )}

          {/* STEP 4: Product Content */}
          {step === 4 && (
            <div className="ap-step-box">
              <h4>What's Inside</h4>
              {productContent.whatsInside.map((it, idx) => (
                <div className="ap-card-mini" key={idx}>
                  <input
                    className="ap-input"
                    placeholder="Title"
                    value={it.title}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        whatsInside: prev.whatsInside.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <textarea
                    className="ap-textarea"
                    placeholder="Description"
                    value={it.description}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        whatsInside: prev.whatsInside.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <div className="ap-inline">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        onSectionFileSelect(e, "whatsInside", idx)
                      }
                    />
                    {it.image ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            it.image.startsWith("/")
                              ? `${API_BASE_URL}${it.image}`
                              : it.image
                          }
                          className="ap-thumb"
                          alt="wi"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() =>
                            removeWhatsInsideImage(
                              {
                                existing: it.image.startsWith("/"),
                                path: it.image,
                              },
                              idx
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                    <button
                      className="ap-btn-danger"
                      onClick={() => removeSectionItem("whatsInside", idx)}
                    >
                      Remove Item
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="ap-btn"
                onClick={() => addSectionItem("whatsInside")}
              >
                Add Item
              </button>

              <h4 style={{ marginTop: 12 }}>Quality Promise</h4>
              {productContent.qualityPromise.map((it, idx) => (
                <div className="ap-card-mini" key={idx}>
                  <input
                    className="ap-input"
                    placeholder="Title"
                    value={it.title}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        qualityPromise: prev.qualityPromise.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <textarea
                    className="ap-textarea"
                    placeholder="Description"
                    value={it.description}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        qualityPromise: prev.qualityPromise.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <div className="ap-inline">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        onSectionFileSelect(e, "qualityPromise", idx)
                      }
                    />
                    {it.image ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            it.image.startsWith("/")
                              ? `${API_BASE_URL}${it.image}`
                              : it.image
                          }
                          className="ap-thumb"
                          alt="qp"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() =>
                            removeQualityPromiseImage(
                              {
                                existing: it.image.startsWith("/"),
                                path: it.image,
                              },
                              idx
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                    <button
                      className="ap-btn-danger"
                      onClick={() => removeSectionItem("qualityPromise", idx)}
                    >
                      Remove Item
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="ap-btn"
                onClick={() => addSectionItem("qualityPromise")}
              >
                Add Item
              </button>

              <h4 style={{ marginTop: 12 }}>Made For</h4>
              {productContent.madeFor.map((it, idx) => (
                <div className="ap-card-mini" key={idx}>
                  <input
                    className="ap-input"
                    placeholder="Title"
                    value={it.title}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        madeFor: prev.madeFor.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <textarea
                    className="ap-textarea"
                    placeholder="Description"
                    value={it.description}
                    onChange={(e) =>
                      setProductContent((prev) => ({
                        ...prev,
                        madeFor: prev.madeFor.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <div className="ap-inline">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onSectionFileSelect(e, "madeFor", idx)}
                    />
                    {it.image ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            it.image.startsWith("/")
                              ? `${API_BASE_URL}${it.image}`
                              : it.image
                          }
                          className="ap-thumb"
                          alt="mf"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() =>
                            removeMadeForImage(
                              {
                                existing: it.image.startsWith("/"),
                                path: it.image,
                              },
                              idx
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                    <button
                      className="ap-btn-danger"
                      onClick={() => removeSectionItem("madeFor", idx)}
                    >
                      Remove Item
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="ap-btn"
                onClick={() => addSectionItem("madeFor")}
              >
                Add Item
              </button>

              <h4 style={{ marginTop: 12 }}>Comparison Table</h4>
              <div className="ap-card-mini">
                <input
                  className="ap-input"
                  placeholder="Table Title"
                  value={productContent.comparisonTable.title}
                  onChange={(e) =>
                    setProductContent((prev) => ({
                      ...prev,
                      comparisonTable: {
                        ...prev.comparisonTable,
                        title: e.target.value,
                      },
                    }))
                  }
                />

                <div className="ap-inline">
                  <div>
                    <label>Our Brand Logo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onComparisonBrandLogoSelect(e, 0)}
                    />
                    {productContent.comparisonTable.ourBrand?.image ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            productContent.comparisonTable.ourBrand.image.startsWith(
                              "/"
                            )
                              ? `${API_BASE_URL}${productContent.comparisonTable.ourBrand.image}`
                              : productContent.comparisonTable.ourBrand.image
                          }
                          className="ap-thumb"
                          alt="ourBrand"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() => {
                            const path =
                              productContent.comparisonTable.ourBrand.image;
                            if (path && path.startsWith("/"))
                              setRemovedComparisonBrandLogos((prev) => [
                                ...prev,
                                path,
                              ]);
                            setProductContent((prev) => ({
                              ...prev,
                              comparisonTable: {
                                ...prev.comparisonTable,
                                ourBrand: {
                                  ...prev.comparisonTable.ourBrand,
                                  image: "",
                                },
                              },
                            }));
                            setComparisonBrandLogoItems((prev) =>
                              prev.filter((_, i) => i !== 0)
                            );
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <label>Other Brand Logo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => onComparisonBrandLogoSelect(e, 1)}
                    />
                    {productContent.comparisonTable.otherBrand?.image ? (
                      <div style={{ position: "relative" }}>
                        <img
                          src={
                            productContent.comparisonTable.otherBrand.image.startsWith(
                              "/"
                            )
                              ? `${API_BASE_URL}${productContent.comparisonTable.otherBrand.image}`
                              : productContent.comparisonTable.otherBrand.image
                          }
                          className="ap-thumb"
                          alt="otherBrand"
                        />
                        <button
                          className="ap-small-x"
                          onClick={() => {
                            const path =
                              productContent.comparisonTable.otherBrand.image;
                            if (path && path.startsWith("/"))
                              setRemovedComparisonBrandLogos((prev) => [
                                ...prev,
                                path,
                              ]);
                            setProductContent((prev) => ({
                              ...prev,
                              comparisonTable: {
                                ...prev.comparisonTable,
                                otherBrand: {
                                  ...prev.comparisonTable.otherBrand,
                                  image: "",
                                },
                              },
                            }));
                            setComparisonBrandLogoItems((prev) =>
                              prev.filter((_, i) => i !== 1)
                            );
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <h5 style={{ marginTop: 8 }}>Features</h5>
                {productContent.comparisonTable.features.map((f, idx) => (
                  <div className="ap-card-mini" key={idx}>
                    <input
                      className="ap-input"
                      placeholder="Feature name"
                      value={f.name}
                      onChange={(e) =>
                        setProductContent((prev) => ({
                          ...prev,
                          comparisonTable: {
                            ...prev.comparisonTable,
                            features: prev.comparisonTable.features.map(
                              (ft, i) =>
                                i === idx ? { ...ft, name: e.target.value } : ft
                            ),
                          },
                        }))
                      }
                    />
                    <div className="ap-inline">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onComparisonIconSelect(e, idx)}
                      />
                      {f.icon ? (
                        <div style={{ position: "relative" }}>
                          <img
                            src={
                              f.icon.startsWith("/")
                                ? `${API_BASE_URL}${f.icon}`
                                : f.icon
                            }
                            className="ap-thumb"
                            alt="feature-icon"
                          />
                          <button
                            className="ap-small-x"
                            onClick={() => {
                              if (f.icon && f.icon.startsWith("/"))
                                setRemovedComparisonFeatureIcons((prev) => [
                                  ...prev,
                                  f.icon,
                                ]);
                              setProductContent((prev) => ({
                                ...prev,
                                comparisonTable: {
                                  ...prev.comparisonTable,
                                  features: prev.comparisonTable.features.map(
                                    (ft, i) =>
                                      i === idx ? { ...ft, icon: "" } : ft
                                  ),
                                },
                              }));
                              setComparisonFeatureIconItems((prev) =>
                                prev.filter((_, i) => i !== idx)
                              );
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ) : null}

                      <input
                        className="ap-input"
                        placeholder="Our Brand text"
                        value={f.ourBrand.text}
                        onChange={(e) =>
                          setProductContent((prev) => ({
                            ...prev,
                            comparisonTable: {
                              ...prev.comparisonTable,
                              features: prev.comparisonTable.features.map(
                                (ft, i) =>
                                  i === idx
                                    ? {
                                        ...ft,
                                        ourBrand: {
                                          ...ft.ourBrand,
                                          text: e.target.value,
                                        },
                                      }
                                    : ft
                              ),
                            },
                          }))
                        }
                      />
                      <input
                        className="ap-input"
                        placeholder="Other Brand text"
                        value={f.otherBrand.text}
                        onChange={(e) =>
                          setProductContent((prev) => ({
                            ...prev,
                            comparisonTable: {
                              ...prev.comparisonTable,
                              features: prev.comparisonTable.features.map(
                                (ft, i) =>
                                  i === idx
                                    ? {
                                        ...ft,
                                        otherBrand: {
                                          ...ft.otherBrand,
                                          text: e.target.value,
                                        },
                                      }
                                    : ft
                              ),
                            },
                          }))
                        }
                      />
                      <button
                        className="ap-btn-danger"
                        onClick={() => removeComparisonFeature(idx)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                <button className="ap-btn" onClick={addComparisonFeature}>
                  Add Feature
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: How to consume + submit */}
          {step === 5 && (
            <div className="ap-step-box">
              <label className="ap-label">How To Consume</label>
              <textarea
                className="ap-textarea"
                value={howToConsume.howToConsume}
                onChange={(e) =>
                  setHowToConsume((prev) => ({
                    ...prev,
                    howToConsume: e.target.value,
                  }))
                }
                placeholder="Explain how to use the product"
              />

              <label className="ap-label">When To Consume</label>
              <input
                className="ap-input"
                value={howToConsume.whenToConsume}
                onChange={(e) =>
                  setHowToConsume((prev) => ({
                    ...prev,
                    whenToConsume: e.target.value,
                  }))
                }
                placeholder="e.g. Morning / After Meal"
              />

              <h4>Specifications</h4>
              {(howToConsume.specifications || []).map((s, idx) => (
                <div
                  className="ap-inline"
                  key={idx}
                  style={{ alignItems: "center" }}
                >
                  <input
                    className="ap-input"
                    placeholder="Name"
                    value={s.name}
                    onChange={(e) =>
                      updateSpecification(idx, "name", e.target.value)
                    }
                  />
                  <input
                    className="ap-input"
                    placeholder="Value"
                    value={s.value}
                    onChange={(e) =>
                      updateSpecification(idx, "value", e.target.value)
                    }
                  />
                  <button
                    className="ap-btn-danger"
                    onClick={() => removeSpecification(idx)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button className="ap-btn" onClick={addSpecification}>
                Add Specification
              </button>

              <div style={{ marginTop: 16 }}>
                <button
                  className="ap-btn-primary"
                  onClick={submitProduct}
                  disabled={loading}
                >
                  {loading
                    ? editingProduct
                      ? "Updating..."
                      : "Creating..."
                    : editingProduct
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="ap-footer">
          <button className="ap-btn" onClick={goPrev} disabled={step === 1}>
            Back
          </button>
          {step < 5 && (
            <button className="ap-btn-primary" onClick={goNext}>
              Next
            </button>
          )}
        </div>

        {toast && <div className="ap-toast">{toast}</div>}
      </div>
    </div>
  );
}
