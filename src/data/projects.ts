export const github = 'https://github.com/rezkysyaputra';

// Slugs match the public repositories. The summaries are kept local so a
// project page still builds when GitHub is unavailable.
export const projects = [
  {
    slug: 'go-payment-aggregator',
    theme: 'payment',
    title: 'Payment Aggregator Service',
    stack: 'Go · Gin · PostgreSQL · Redis · Docker',
    summary: 'I built a Go API that lets merchants use Midtrans and Xendit through a single checkout integration.',
    intro: 'I built a Go API that lets a merchant switch between Midtrans and Xendit for each order. The checkout changes one field to choose the gateway.',
    flowTitle: 'From checkout to confirmation',
    steps: [
      {
        title: 'Create a transaction',
        text: 'For the sample receipt, the merchant sends the order ID, amount and payment method, with Xendit as the provider.',
        endpoint: 'POST /api/v1/transactions',
      },
      {
        title: 'Route the payment',
        text: 'The Xendit adapter translates the payment method into the format Xendit expects. The API returns a transaction ID and a link where the customer can pay.',
      },
      {
        title: 'Notify the merchant',
        text: 'When Xendit sends a webhook, the service forwards the new status to the merchant’s callback URL. The merchant can also check the status by transaction ID.',
        endpoint: 'GET /api/v1/transactions/{id}',
      },
    ],
    engineeringTitle: 'One interface for two gateways',
    engineering: 'I used a hexagonal architecture to keep gateway code out of the payment rules. Midtrans and Xendit implement the same Go interface. In unit tests I can swap either adapter for a mock and run the checkout flow offline.',
    tools: [
      ['HTTP API', 'Go, Gin, OpenAPI'],
      ['Storage and caching', 'PostgreSQL, GORM, optional Redis'],
      ['Configuration and logging', 'Viper, Logrus'],
      ['Testing and deployment', 'Testify, Docker Compose'],
    ],
  },
  {
    slug: 'begal-backend',
    theme: 'water',
    title: 'Water Delivery API',
    stack: 'TypeScript · Node.js · Express · MongoDB',
    summary: 'My team built Beli Galon for ordering drinking water. The API handles product listings, Midtrans payments and seller ratings.',
    intro: 'Beli Galon connects people ordering drinking water and other beverages with local sellers. I worked on the backend with Team 4 for our ProductZilla MSIB capstone.',
    flowTitle: 'From listing to seller rating',
    steps: [
      {
        title: 'List a product',
        text: 'A seller adds a product to the catalogue. Cloudinary hosts the photos and the API saves the product details in MongoDB.',
      },
      {
        title: 'Place an order',
        text: 'In the demo, a customer orders two 19-litre refills. The backend records the order and uses Midtrans to collect payment.',
      },
      {
        title: 'Review the seller',
        text: 'When the customer leaves a review, the API automatically updates the seller’s rating for the next shopper.',
      },
    ],
    engineeringTitle: 'Two roles, one API',
    engineering: 'The Express API checks the account’s role before allowing an action like editing a listing. We used JWT for sign-in and Zod to validate incoming data. I wrote Jest tests and documented the endpoints in Swagger at /api-docs.',
    tools: [
      ['HTTP API', 'TypeScript, Node.js, Express, Swagger'],
      ['Storage', 'MongoDB, Mongoose'],
      ['Access and validation', 'JWT, Zod'],
      ['Payments and media', 'Midtrans, Cloudinary'],
    ],
  },
] as const;

export type Project = (typeof projects)[number];
