// URL base de la API FakeStore
const API_URL = "https://fakestoreapi.com";

// 1) process.argv + métodos de arrays: slice(2)
//    2) destructuring de los argumentos
const args = process.argv.slice(2);
const [method, resource, ...params] = args;

// Pequeña ayuda para imprimir uso
function usage() {
  console.log(`
Uso:
  npm run start GET products
  npm run start GET products <id>
  npm run start POST products "<title>" <price> "<category>" ["tag1,tag2,tag3"]
  npm run start DELETE products <id>
`);
}

// Maneja respuestas que a veces vienen vacías en DELETE (FakeStore)
async function safeJson(res) {
  try {
    return await res.json();
  } catch {
    return "Respuesta vacía (la API no devolvió JSON)";
  }
}

async function main() {
  try {
    if (method === "GET" && resource === "products") {
      // 3) destructuring de params
      const [id] = params;

      if (id) {
        const res = await fetch(`${API_URL}/products/${id}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        console.log(`✅ Producto con id ${id}:`);
        console.log(data);
      } else {
        const res = await fetch(`${API_URL}/products`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        console.log("✅ Lista de productos:");
        console.log(data);
      }
      return;
    }

    if (method === "POST" && resource === "products") {
      // params: title, price, category, [tagsCSV]
      let [title, price, category, tagsCSV] = params;

      if (!title || !price || !category) {
        console.log('⚠️ Falta info. Usa: npm run start POST products "<title>" <price> "<category>" ["tag1,tag2"]');
        return usage();
      }

      // 4) métodos de strings: trim para limpiar espacios
      title = title.trim();
      category = category.trim();

      // 5) métodos de arrays/strings: split + map + filter para tags opcionales
      const tags = (tagsCSV || "")
        .split(",")           // "a,b,c" -> ["a","b","c"]
        .map(t => t.trim())   // limpia espacios por tag
        .filter(Boolean);     // elimina vacíos

      // Base del body
      const base = { title, price: Number(price), category };

      // 6) spread operator para clonar/combinar objetos (sumamos tags solo si existen)
      const body = { ...base, ...(tags.length ? { tags } : {}) };

      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // 7) spread no aplica en JSON, pero dejamos el objeto combinado arriba
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log("✅ Producto creado:");
      console.log(data);
      return;
    }

    if (method === "DELETE" && resource === "products") {
      const [id] = params;
      if (!id) {
        console.log("⚠️ Debes indicar un id. Ej: npm run start DELETE products 7");
        return usage();
      }

      const res = await fetch(`${API_URL}/products/${id}`, { method: "DELETE" });
      // FakeStore a veces devuelve vacío → usamos safeJson
      const data = await safeJson(res);

      console.log(`✅ Intento de eliminar producto con id ${id}:`);
      console.log(data);
      return;
    }

    console.log("❌ Comando no reconocido.");
    usage();
  } catch (err) {
    console.error("💥 Error:", err.message);
  }
}

main();
