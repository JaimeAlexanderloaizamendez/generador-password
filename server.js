const express = require('express');
const app = express();
const crypto = require('crypto');


app.use(express.static('public'));

app.get('/password', (req, res) => {

  console.log("PARAMETROS:", req.query); // 👈 para verificar

  const length = parseInt(req.query.long) || 10;

  // ⚠️ Convertir correctamente a booleano
  const useLetters = req.query.l === 'true';
  const useNumbers = req.query.n === 'true';
  const useSymbols = req.query.s === 'true';

  let caracteres = '';

  if (useLetters) {
    caracteres += 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  }

  if (useNumbers) {
    caracteres += '0123456789';
  }

  if (useSymbols) {
    caracteres += '!@#$%^&*()_+';
  }

  if (caracteres.length === 0) {
    return res.send('⚠️ Selecciona al menos una opción');
  }

  let password = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * caracteres.length);
    password += caracteres[randomIndex];
  }

  res.send(password);
});
app.get('/check-password', async (req, res) => {

  const password = req.query.pass;

  if (!password) {
    return res.send("⚠️ Ingresa una contraseña");
  }

  try {
    // 🔐 1. Generar hash SHA-1
    const sha1 = crypto
      .createHash('sha1')
      .update(password)
      .digest('hex')
      .toUpperCase();

    // 🔹 2. Separar prefijo y sufijo
    const prefix = sha1.substring(0, 5);
    const suffix = sha1.substring(5);

    // 🔹 3. Consultar API
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    const data = await response.text();

    const lines = data.split('\n');

    // 🔹 4. Comparar localmente
    for (let line of lines) {
      const [hashSuffix, count] = line.split(':');

      if (hashSuffix.trim() === suffix) {
        return res.send(`❌ Filtrada ${count} veces`);
      }
    }

    // 🔹 5. Si no aparece
    res.send("✅ No encontrada en filtraciones");

  } catch (error) {
    console.error(error);
    res.send("⚠️ Error consultando la API");
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log("Servidor corriendo en puerto " + port);
});