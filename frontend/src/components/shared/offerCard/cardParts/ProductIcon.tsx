import ProductPhoto from "../../ui/ProductPhoto";

type ProductIconProps = {
  productName: string;
  categoryName?: string | null;
  photoUrl?: string | null;
};

const productRules: [RegExp, string][] = [
  [/chocolate|šokolad|sokolad|шоколад/, "🍫"],
  [/butter|sviest|масло/, "🧈"],
  [/cheese|suris|sūris|сыр/, "🧀"],
  [/yogurt|yoghurt|jogurt|йогурт/, "🥛"],
  [/milk|pienas|молоко/, "🥛"],
  [/cream|grietin|сливки/, "🥛"],
  [/banana|banan|банан/, "🍌"],
  [/apple|obuol|яблок/, "🍎"],
  [/orange|apelsin|апельсин/, "🍊"],
  [/strawberr|brask|brašk|клубник/, "🍓"],
  [/grape|vynuog|виноград/, "🍇"],
  [/lemon|citrin|лимон/, "🍋"],
  [/watermelon|arbuz|arbūz|арбуз/, "🍉"],
  [/tomato|pomidor|помидор/, "🍅"],
  [/potato|bulv|картоф/, "🥔"],
  [/carrot|mork|морков/, "🥕"],
  [/cucumber|agurk|огур/, "🥒"],
  [/onion|svogun|svogūn|лук/, "🧅"],
  [/garlic|cesnak|česnak|чеснок/, "🧄"],
  [/broccoli|brokol|брокколи/, "🥦"],
  [/mushroom|gryb|гриб/, "🍄"],
  [/avocado|avokad|авокадо/, "🥑"],
  [/pepper|paprik|перец/, "🫑"],
  [/egg|kiausin|kiaušin|яйц/, "🥚"],
  [/chicken|vistien|vištien|куриц/, "🍗"],
  [/salmon|lasis|lašiš|лосос/, "🐟"],
  [/fish|tuna|zuvis|žuvis|рыба/, "🐟"],
  [/shrimp|krevet|кревет/, "🦐"],
  [/pork|beef|meat|mes[ao]|мясо/, "🥩"],
  [/sausage|desr|dešr|колбас/, "🌭"],
  [/bread|duona|хлеб/, "🍞"],
  [/croissant|kruasan|круассан/, "🥐"],
  [/pasta|noodle|makaron|макарон/, "🍝"],
  [/rice|ryz|ryž|рис/, "🍚"],
  [/pizza|pica|пицц/, "🍕"],
  [/coffee|kava|кофе/, "☕"],
  [/tea\b|arbata|чай/, "🍵"],
  [/juice|sultys|сок/, "🧃"],
  [/water|vanduo|вода/, "💧"],
  [/cola|soda|lemonade|limonad/, "🥤"],
  [/beer|alus|пиво/, "🍺"],
  [/wine|vynas|вино/, "🍷"],
  [/ice cream|ledai|морожен/, "🍦"],
  [/cookie|biscuit|sausain|печенье/, "🍪"],
  [/cake|tortas|торт/, "🍰"],
  [/candy|saldain|конфет/, "🍬"],
  [/honey|medus|мёд/, "🍯"],
  [/salt|druska|соль/, "🧂"],
  [/nuts|peanut|riesut|riešut|орех/, "🥜"],
];

const categoryRules: [RegExp, string][] = [
  [/dairy|milk|pieno|молоч/, "🥛"],
  [/meat|poultry|mesa|mėsa|мясо/, "🥩"],
  [/fish|seafood|zuvis|žuvis/, "🐟"],
  [/bakery|bread|duona|хлеб/, "🍞"],
  [/fruit|vaisiai|фрукт/, "🍎"],
  [/vegetable|darzov|daržov|овощ/, "🥕"],
  [/pasta|grain|rice|kruop/, "🍝"],
  [/sweet|chocolate|dessert|saldum/, "🍫"],
  [/drink|beverage|gerim|gėrim|напит/, "🥤"],
  [/household|cleaning|buit/, "🧴"],
  [/hygiene|higien/, "🧼"],
];

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getProductEmoji(productName: string, categoryName?: string | null) {
  const name = normalize(productName);

  const productMatch = productRules.find(([pattern]) => pattern.test(name));

  if (productMatch) {
    return productMatch[1];
  }

  const category = normalize(categoryName ?? "");

  const categoryMatch = categoryRules.find(([pattern]) =>
    pattern.test(category),
  );

  return categoryMatch?.[1] ?? "🛒";
}

export default function ProductIcon({
  productName,
  categoryName,
  photoUrl,
}: ProductIconProps) {
  if (photoUrl) {
    return (
      <ProductPhoto
        photoUrl={photoUrl}
        className="aspect-square h-full w-full overflow-hidden rounded-lg border border-gray-300 sm:rounded-xl"
      />
    );
  }

  return (
    <span aria-hidden="true" className="leading-none">
      {getProductEmoji(productName, categoryName)}
    </span>
  );
}
