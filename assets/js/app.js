// Loteria MiLoto en JS
const CONFIG = { MIN: 1, MAX: 39, COUNT: 5 };

function getUniqueRandomNumbers(count, min, max) {
  const set = new Set();
  while (set.size < count) {
    set.add(Math.floor(Math.random() * (max - min + 1)) + min);
  }
  return Array.from(set).sort((a, b) => a - b);
}

function validateUserNumbers(nums, { min, max, count }) {
  const errors = [];
  if (nums.length !== count)
    errors.push(`Debes ingresar exactamente ${count} números.`);
  const seen = new Set();
  nums.forEach((n, i) => {
    if (!Number.isInteger(n))
      errors.push(`El campo #${i + 1} no es un número entero.`);
    if (n < min || n > max)
      errors.push(`El número ${n} debe estar entre ${min} y ${max}.`);
    if (seen.has(n)) errors.push(`El número ${n} está repetido.`);
    seen.add(n);
  });
  return { ok: errors.length === 0, errors };
}

function renderNumbers(container, numbers) {
  container.innerHTML = "";
  numbers.forEach((n) => {
    const span = document.createElement("span");
    span.className = "num";
    span.textContent = n;
    container.appendChild(span);
  });
}

function renderResult({ userNumbers, winners, hitNumbers }) {
  const wrap = document.getElementById("resultado");
  wrap.innerHTML = "";

  const userBlock = document.createElement("div");
  userBlock.className = "numbers";
  renderNumbers(userBlock, userNumbers);

  const winBlock = document.createElement("div");
  winBlock.className = "numbers";
  renderNumbers(winBlock, winners);

  const pills = document.createElement("div");
  const pillHits = document.createElement("span");
  pillHits.className = "pill";
  pillHits.textContent = `Aciertos: ${hitNumbers.length}`;

  const pillList = document.createElement("span");
  pillList.className = "pill";
  pillList.textContent = hitNumbers.length
    ? `Números acertados: ${hitNumbers.join(", ")}`
    : "Sin aciertos";

  pills.appendChild(pillHits);
  pills.appendChild(pillList);

  const section = document.createElement("div");
  section.innerHTML = `<p><strong>Tu elección</strong></p>`;
  section.appendChild(userBlock);

  const section2 = document.createElement("div");
  section2.innerHTML = `<p><strong>Números ganadores</strong></p>`;
  section2.appendChild(winBlock);

  wrap.appendChild(section);
  wrap.appendChild(section2);
  wrap.appendChild(pills);
}

function getNumbersFromForm(form) {
  return ["n1", "n2", "n3", "n4", "n5"]
    .map((name) => form.elements[name]?.value)
    .map((v) => Number.parseInt(String(v), 10));
}

function setNumbersToForm(form, nums) {
  ["n1", "n2", "n3", "n4", "n5"].forEach((name, i) => {
    form.elements[name].value = nums[i] ?? "";
  });
}

function clearErrors(form) {
  form.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
}

function showErrors(form, errors) {
  const firstErr = form.querySelector('[data-error-for="n1"]');
  firstErr.textContent = errors.join(" ");
}

function runSinglePlay(userNumbers) {
  const winners = getUniqueRandomNumbers(CONFIG.COUNT, CONFIG.MIN, CONFIG.MAX);
  const hitNumbers = userNumbers.filter((n) => winners.includes(n));
  renderResult({ userNumbers, winners, hitNumbers });
}

function onSubmit(e) {
  e.preventDefault();
  const form = e.currentTarget;
  clearErrors(form);
  const numbers = getNumbersFromForm(form).sort((a, b) => a - b);
  const { ok, errors } = validateUserNumbers(numbers, {
    min: CONFIG.MIN,
    max: CONFIG.MAX,
    count: CONFIG.COUNT,
  });
  if (!ok) return showErrors(form, errors);
  runSinglePlay(numbers);
  document
    .getElementById("resultado")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

function onQuickPick(e) {
  e.preventDefault();
  const form = document.getElementById("form-jugada");
  const nums = getUniqueRandomNumbers(CONFIG.COUNT, CONFIG.MIN, CONFIG.MAX);
  setNumbersToForm(form, nums);
  const { ok, errors } = validateUserNumbers(nums, {
    min: CONFIG.MIN,
    max: CONFIG.MAX,
    count: CONFIG.COUNT,
  });
  if (!ok) {
    clearErrors(form);
    showErrors(form, errors);
    return;
  }
  runSinglePlay(nums);
  document
    .getElementById("resultado")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

function init() {
  const form = document.getElementById("form-jugada");
  const btnRnd = document.getElementById("btn-aleatorio");
  const btnClear = document.getElementById("btn-limpiar");

  form.addEventListener("submit", onSubmit);
  btnRnd.addEventListener("click", onQuickPick);
  btnClear.addEventListener("click", onClearForm);
}

document.addEventListener("DOMContentLoaded", init);

function onClearForm(e) {
  e.preventDefault();
  const form = document.getElementById("form-jugada");
  ["n1", "n2", "n3", "n4", "n5"].forEach(
    (name) => (form.elements[name].value = "")
  );
  document.getElementById("resultado").innerHTML =
    '<p class="muted">Formulario limpiado. Aún no has jugado.</p>';
}
