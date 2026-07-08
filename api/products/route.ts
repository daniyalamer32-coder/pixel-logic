// api/products/route.ts
// This is an example of a Next.js App Router API endpoint.

export async function GET(request: Request) {
  // Hardcoded list of sample products relevant to Fasten & Co.
  const sampleProducts = [
    {
      id: "BTN-01",
      name: "Polished Raw Brass Button",
      category: "Hardware",
      size: "15mm",
      inStock: true
    },
    {
      id: "ZIP-04",
      name: "Black Nylon Coil Zipper",
      category: "Trim",
      length: "20cm",
      inStock: true
    },
    {
      id: "LBL-02",
      name: "Gold Thread Woven Label",
      category: "Label",
      material: "Cotton",
      inStock: false
    }
  ];

  // Return the data as a JSON response with an HTTP 200 (OK) status code
  return Response.json(sampleProducts, { status: 200 });
}
