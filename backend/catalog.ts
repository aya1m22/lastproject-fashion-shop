type StoreCategory = "men" | "women" | "accessories" | "babies";

export interface CatalogProduct {
  id: number;
  name: string;
  description: string;
  price: string;
  category: StoreCategory;
  subcategory: string;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  colorStock: Record<string, number>;
  styleTags: string[];
  skinToneMatch: string[];
  bodyShapeMatch: string[];
  stock: number;
}

const shoeSizes = ["6", "7", "8", "9", "10", "11", "12"];
const apparelSizes = ["XS", "S", "M", "L", "XL"];

const makeProduct = (
  id: number,
  name: string,
  description: string,
  price: string,
  category: StoreCategory,
  subcategory: string,
  imageUrl: string,
  sizes: string[],
  colorStock: Record<string, number>,
  styleTags: string[],
  skinToneMatch: string[] = ["warm", "cool", "neutral", "deep"],
  bodyShapeMatch: string[] = ["hourglass", "pear", "apple", "rectangle", "inverted-triangle"],
): CatalogProduct => {
  const stock = Object.values(colorStock).reduce((sum, count) => sum + count, 0);
  return {
    id,
    name,
    description,
    price,
    category,
    subcategory,
    imageUrl,
    sizes,
    colors: Object.keys(colorStock),
    colorStock,
    styleTags,
    skinToneMatch,
    bodyShapeMatch,
    stock,
  };
};

export const initialCatalog: CatalogProduct[] = [
  makeProduct(1001, "Satin Evening Dress", "Flowing satin dress for formal events and night dinners.", "119.00", "women", "dresses", "https://i.pinimg.com/236x/2f/cd/a9/2fcda9e626f70762e806a56e3fb93bff.jpg", apparelSizes, { Black: 3, Emerald: 2, Burgundy: 2 }, ["elegant", "formal"]),
  makeProduct(1002, "Minimal Chic Dress", "Soft silhouette dress for everyday elegance.", "98.00", "women", "dresses", "https://i.pinimg.com/236x/0d/00/9e/0d009e50ca17dc253027f50dea64982e.jpg", apparelSizes, { Black: 3, Beige: 2, White: 2 }, ["minimal", "casual"]),
  makeProduct(1003, "Classic Button Blouse", "Crisp blouse for office and smart-casual outfits.", "54.00", "women", "shirts", "https://i.pinimg.com/236x/95/3e/2e/953e2e20c2650146e486cff48fa104ca.jpg", apparelSizes, { White: 4, Blue: 3, Black: 3 }, ["office", "classic"]),
  makeProduct(1004, "Striped Ruffle Top", "Lightweight striped top with feminine ruffle details.", "46.00", "women", "shirts", "https://i.pinimg.com/236x/8b/42/57/8b425779a37fa788d228fd3d9965eeca.jpg", apparelSizes, { Navy: 3, White: 3, Black: 2 }, ["trendy", "daywear"]),
  makeProduct(1005, "Wide Leg Denim Jogger", "Relaxed high-rise denim jogger with tapered ankle.", "62.00", "women", "pants", "https://i.pinimg.com/236x/81/ea/4f/81ea4f7781fc596b5fd5e0080846996e.jpg", apparelSizes, { Blue: 4, Black: 3, Gray: 2 }, ["streetwear", "comfort"]),
  makeProduct(1006, "Drawstring Denim Pants", "Stretch denim pants for all-day movement and style.", "58.00", "women", "pants", "https://i.pinimg.com/236x/11/3b/db/113bdb97cb490ea9aaf965c6116c2d62.jpg", apparelSizes, { Blue: 3, Black: 3, Olive: 2 }, ["casual", "urban"]),
  makeProduct(1007, "Leopard Satin Pajama Set", "Soft satin pajama set with breathable fabric.", "48.00", "women", "pajamas", "https://i.pinimg.com/236x/57/f1/a9/57f1a9544e17e8e60d236bd134b3f6c3.jpg", apparelSizes, { Black: 3, Beige: 2, Pink: 2 }, ["sleepwear", "comfort"]),
  makeProduct(1008, "Silk Lounge Pajama", "Premium silk loungewear for evenings and weekends.", "69.00", "women", "pajamas", "https://i.pinimg.com/236x/8b/97/c4/8b97c4ca16494785bd9170df5912b03f.jpg", apparelSizes, { White: 3, Black: 2, Lavender: 2 }, ["loungewear", "luxury"]),
  makeProduct(1009, "Designer Shoulder Bag", "Structured shoulder bag with premium finish.", "135.00", "women", "bags", "https://i.pinimg.com/236x/5d/d6/f7/5dd6f72cc3a867b951b936c29f0a6409.jpg", ["One Size"], { Black: 3, Brown: 3, White: 2 }, ["bags", "luxury"]),
  makeProduct(1010, "Crossbody Daily Bag", "Compact crossbody bag for daily essentials.", "89.00", "women", "bags", "https://i.pinimg.com/236x/46/8b/7c/468b7c6f5216b6d07dab9b5c0a3518e1.jpg", ["One Size"], { Black: 3, Beige: 2, Tan: 2 }, ["bags", "daily"]),
  makeProduct(1011, "Modern Women's Accessory Set", "Curated accessory piece for elevated outfits.", "39.00", "women", "accessories", "https://i.pinimg.com/236x/d2/79/10/d27910324786bfec0bb7d71426f799fa.jpg", ["One Size"], { Gold: 3, Silver: 3, Black: 2 }, ["accessories", "minimal"]),
  makeProduct(1012, "Luxury Accent Accessory", "Statement accessory for day-to-night styling.", "44.00", "women", "accessories", "https://i.pinimg.com/236x/f7/30/bf/f730bf9f903afbad53d6ca223e2cc050.jpg", ["One Size"], { Gold: 2, Silver: 2, Rose: 2 }, ["accessories", "statement"]),
  makeProduct(1013, "Women's Casual Sneakers", "Everyday sneakers with cushioned sole and grip.", "76.00", "women", "shoes", "https://i.pinimg.com/236x/9e/25/06/9e250626d1dd1f445c73829ba4a0b7f7.jpg", shoeSizes, { White: 4, Black: 3, Gray: 2 }, ["shoes", "casual"]),
  makeProduct(1014, "Classic Oxford Shoes", "Refined oxfords for office and formal looks.", "92.00", "women", "shoes", "https://i.pinimg.com/236x/ff/67/2d/ff672db225c563fd21a56e153d86bbb8.jpg", shoeSizes, { Black: 3, Brown: 2, White: 2 }, ["shoes", "formal"]),

  makeProduct(2001, "Retro Fit Men Shirt", "Tailored retro shirt with breathable cotton blend.", "57.00", "men", "shirts", "https://i.pinimg.com/236x/c6/79/53/c67953fdafc2f294c83be65ef6d97503.jpg", apparelSizes, { Black: 3, White: 3, Blue: 2 }, ["retro", "smart"]),
  makeProduct(2002, "Street Casual Men Shirt", "Relaxed shirt for daywear and layered outfits.", "49.00", "men", "shirts", "https://i.pinimg.com/236x/d7/63/c8/d763c8bf857b98591f70e19d41df718a.jpg", apparelSizes, { Black: 3, Olive: 2, Gray: 2 }, ["streetwear", "casual"]),
  makeProduct(2003, "Urban Men Pants", "Comfort-fit pants for city and travel styling.", "61.00", "men", "pants", "https://i.pinimg.com/236x/7f/8c/28/7f8c285f1c81c5b39969cba90e6b3706.jpg", apparelSizes, { Black: 3, Khaki: 3, Gray: 2 }, ["urban", "daily"]),
  makeProduct(2004, "Classic Denim Pants", "Modern denim with tapered leg and stretch comfort.", "64.00", "men", "pants", "https://i.pinimg.com/236x/43/d3/1e/43d31e9c20a4427494a8e3f095115981.jpg", apparelSizes, { Blue: 4, Black: 3, Stone: 2 }, ["denim", "classic"]),
  makeProduct(2005, "Men Lounge Pajama Set", "Soft men pajama set for relaxed sleepwear.", "52.00", "men", "pajamas", "https://i.pinimg.com/236x/68/38/83/683883e23f23b09ea888ea2defea96af.jpg", apparelSizes, { Black: 3, Navy: 2, Gray: 2 }, ["sleepwear", "comfort"]),
  makeProduct(2006, "Cotton Nightwear Set", "Breathable cotton set designed for all-night comfort.", "47.00", "men", "pajamas", "https://i.pinimg.com/236x/55/0d/51/550d510ed410970c52c7dd1704cfd0d9.jpg", apparelSizes, { Blue: 3, Black: 3, White: 2 }, ["sleepwear", "cotton"]),
  makeProduct(2007, "Men Leather Boots", "Durable boots with all-day support.", "118.00", "men", "shoes", "https://i.pinimg.com/236x/56/c4/0c/56c40cae9c822770083e143b3396b268.jpg", shoeSizes, { Black: 3, Brown: 3, Gray: 2 }, ["boots", "street"]),
  makeProduct(2008, "Men Casual Sneakers", "Lightweight sneakers for daily and weekend use.", "84.00", "men", "shoes", "https://i.pinimg.com/236x/81/b3/83/81b383748234383c2763f91807d8d2b0.jpg", shoeSizes, { White: 4, Black: 3, Navy: 2 }, ["sneakers", "casual"]),

  makeProduct(2101, "Men Watch - Gold", "Gold watch selected for warm/deep skin tones.", "149.00", "accessories", "watches", "https://i.pinimg.com/236x/8b/67/62/8b67624ec88a85190e3abcb7adc122d0.jpg", ["One Size"], { Gold: 3 }, ["watch", "gold", "men"], ["warm", "deep"], ["all"]),
  makeProduct(2102, "Men Watch - Silver", "Silver watch selected for cool/neutral skin tones.", "149.00", "accessories", "watches", "https://i.pinimg.com/236x/cb/13/4b/cb134b1555ed4fd98e7dec8970e3f2f4.jpg", ["One Size"], { Silver: 3 }, ["watch", "silver", "men"], ["cool", "neutral"], ["all"]),
  makeProduct(2103, "Men Watch - Black", "Matte black watch for modern monochrome styling.", "139.00", "accessories", "watches", "https://i.pinimg.com/236x/b5/33/02/b5330294f8bc1b81861c16f046934e76.jpg", ["One Size"], { Black: 3 }, ["watch", "black", "men"], ["cool", "neutral", "deep"], ["all"]),
  makeProduct(2104, "Men Watch - White", "Clean white watch for high-contrast outfits.", "139.00", "accessories", "watches", "https://i.pinimg.com/236x/49/f3/41/49f34155fa512719c5adcab2cd20f47d.jpg", ["One Size"], { White: 3 }, ["watch", "white", "men"], ["warm", "cool", "neutral"], ["all"]),
  makeProduct(2105, "Men Ring - Gold", "Gold signet-style ring for warm undertones.", "79.00", "accessories", "rings", "https://i.pinimg.com/236x/41/b4/cd/41b4cd42f6280b51cc5fcde883aeb2a3.jpg", ["7", "8", "9", "10", "11", "12"], { Gold: 3 }, ["ring", "gold", "men"], ["warm", "deep"], ["all"]),
  makeProduct(2106, "Men Ring - Silver", "Silver ring with clean geometric profile.", "79.00", "accessories", "rings", "https://i.pinimg.com/236x/51/bf/ab/51bfabc08a46d5690ffb2c4096398baf.jpg", ["7", "8", "9", "10", "11", "12"], { Silver: 3 }, ["ring", "silver", "men"], ["cool", "neutral"], ["all"]),
  makeProduct(2107, "Men Ring - Black", "Bold black ring for statement styling.", "74.00", "accessories", "rings", "https://i.pinimg.com/236x/54/da/c4/54dac4fdadae1c121bd93674053ee66c.jpg", ["7", "8", "9", "10", "11", "12"], { Black: 3 }, ["ring", "black", "men"], ["cool", "deep"], ["all"]),
  makeProduct(2108, "Men Ring - White", "White-toned minimalist ring for clean looks.", "74.00", "accessories", "rings", "https://i.pinimg.com/236x/8e/d5/a6/8ed5a64aa84c581862de9b092e4c7c7f.jpg", ["7", "8", "9", "10", "11", "12"], { White: 3 }, ["ring", "white", "men"], ["warm", "neutral"], ["all"]),
  
  // Babies Category
  makeProduct(3001, "Organic Cotton Onesie", "Ultra-soft organic cotton onesie for delicate skin.", "24.00", "babies", "clothing", "https://i.pinimg.com/236x/01/95/9b/01959b5832a87d605c31256795f59013.jpg", ["0-3M", "3-6M", "6-12M"], { White: 10, Sky: 5, Rose: 5 }, ["organic", "basics"]),
  makeProduct(3002, "Knit Baby Sweater", "Warm hand-knit sweater in soft ivory wool.", "45.00", "babies", "clothing", "https://i.pinimg.com/236x/77/8c/d7/778cd78e4740263f339462e740cf433a.jpg", ["6-12M", "12-18M", "18-24M"], { Ivory: 5, Gray: 3 }, ["winter", "knit"]),
  makeProduct(3003, "Soft Leather Booties", "Handcrafted soft leather booties for first steps.", "35.00", "babies", "shoes", "https://i.pinimg.com/236x/8e/9c/e8/8e9ce8e843e9339a9339a9339a9339a9.jpg", ["2", "3", "4", "5"], { Tan: 4, Brown: 4 }, ["shoes", "leather"]),
  makeProduct(3004, "Baby Beanie & Mittens", "Cozy set for cool weather outings.", "18.00", "babies", "accessories", "https://i.pinimg.com/236x/7d/83/81/7d83818e843e9339a9339a9339a9339a9.jpg", ["One Size"], { Gray: 10, Beige: 10 }, ["accessories", "winter"]),
];

export const catalogById = new Map(initialCatalog.map((product) => [product.id, product]));
