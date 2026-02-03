const API = "http://127.0.0.1:5000";

// ================= AUTH =================

// SIGNUP
function signup(){
    fetch(API + "/signup", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            name: document.getElementById("s_name").value,
            email: document.getElementById("s_email").value,
            password: document.getElementById("s_pass").value
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.msg);

        // AUTO LOGIN
        localStorage.setItem("uid", data.id);
        localStorage.setItem("uname", document.getElementById("s_name").value);

        window.location = "index.html";
    })
    .catch(() => alert("Backend not running"));
}

// LOGIN
function login(){
    fetch(API + "/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            email: document.getElementById("l_email").value,
            password: document.getElementById("l_pass").value
        })
    })
    .then(res => res.json())
    .then(user => {
        if(user.id){
            localStorage.setItem("uid", user.id);
            localStorage.setItem("uname", user.name);
            window.location = "index.html";
        } else {
            alert("Invalid email or password");
        }
    })
    .catch(() => alert("Backend not running"));
}

// LOGOUT
function logout(){
    localStorage.removeItem("uid");
    localStorage.removeItem("uname");
    window.location = "login.html";
}

// ================= NAVIGATION =================
function goPage(p){
    window.location = p;
}

// ================= STORAGE =================
let saved = JSON.parse(localStorage.getItem("savedRecipes")) || [];
let fav   = JSON.parse(localStorage.getItem("favRecipes")) || [];

// ================= HYBRID GENERATE RECIPE =================
function generateRecipe(){
    let ing = document.getElementById("ing").value.trim();
    if(!ing){
        alert("Please enter ingredients");
        return;
    }

    // ---- TRY BACKEND (DEEPSEEK / FALLBACK) ----
    fetch(API + "/generate_recipe", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ ingredients: ing })
    })
    .then(res => res.json())
    .then(data => {
        if(data && data.recipe){
            document.getElementById("out").innerHTML = `
            <div class="card">
                <small>Generated using: ${data.source}</small>
                <pre>${data.recipe}</pre>
                <button onclick="saveRecipe('Generated Recipe','${data.recipe.replace(/'/g,"")}')">💾 Save</button>
                <button onclick="addFav('Generated Recipe','${data.recipe.replace(/'/g,"")}')">❤️ Favourite</button>
            </div>`;
        } else {
            runRuleBased(ing);
        }
    })
    .catch(() => {
        runRuleBased(ing);
    });
}

// ================= RULE BASED (ORIGINAL LOGIC) =================
function runRuleBased(ing){
    const recipes = [
        {
            title: "Veg Masala Stir Fry",
            content: `Ingredients:
${ing}

Instructions:
1. Heat oil in a pan.
2. Add all vegetables and spices.
3. Stir fry on medium flame.
4. Cook until vegetables are soft.
5. Serve hot.

Cooking Time: 20 minutes
Calories: ~220 kcal`
        },
        {
            title: "Simple Vegetable Curry",
            content: `Ingredients:
${ing}

Instructions:
1. Heat oil and add spices.
2. Add chopped vegetables.
3. Add water and simmer.
4. Cook until gravy thickens.
5. Garnish and serve.

Cooking Time: 25 minutes
Calories: ~260 kcal`
        },
        {
            title: "Mixed Veg Rice Bowl",
            content: `Ingredients:
${ing}

Instructions:
1. Cook rice separately.
2. Sauté vegetables with spices.
3. Mix vegetables with rice.
4. Cook for 5 minutes.
5. Serve warm.

Cooking Time: 18 minutes
Calories: ~300 kcal`
        },
        {
            title: "Quick Veg Sandwich Filling",
            content: `Ingredients:
${ing}

Instructions:
1. Finely chop vegetables.
2. Sauté with minimal oil.
3. Season with salt and pepper.
4. Use as sandwich stuffing.
5. Toast and serve.

Cooking Time: 10 minutes
Calories: ~180 kcal`
        },
        {
            title: "Healthy Veg Omelette Style",
            content: `Ingredients:
${ing}

Instructions:
1. Chop vegetables finely.
2. Mix with batter (or egg).
3. Cook on low flame.
4. Flip and cook evenly.
5. Serve hot.

Cooking Time: 12 minutes
Calories: ~200 kcal`
        }
    ];

    let chosen = [];
    while(chosen.length < 3){
        let r = recipes[Math.floor(Math.random() * recipes.length)];
        if(!chosen.includes(r)) chosen.push(r);
    }

    let html = "";
    chosen.forEach(r => {
        html += `
        <div class="card">
            <h3>${r.title}</h3>
            <pre>${r.content}</pre>
            <button onclick="saveRecipe('${r.title}','${r.content.replace(/'/g,"")}')">💾 Save</button>
            <button onclick="addFav('${r.title}','${r.content.replace(/'/g,"")}')">❤️ Favourite</button>
        </div>`;
    });

    document.getElementById("out").innerHTML = html;
}

// ================= SAVE =================
function saveRecipe(name, ing){
    saved.push({name, ing});
    localStorage.setItem("savedRecipes", JSON.stringify(saved));
    alert("Recipe saved");
}

// ================= FAVOURITE =================
function addFav(name, ing){
    fav.push({name, ing});
    localStorage.setItem("favRecipes", JSON.stringify(fav));
    alert("Added to favourite");
}

// ================= LOAD SAVED =================
function loadSaved(){
    let box = document.getElementById("savedList");
    box.innerHTML = "";
    saved.forEach((r,i)=>{
        box.innerHTML += `
        <div class="card">
            <b>${r.name}</b><br>${r.ing}<br><br>
            <button onclick="addFav('${r.name}','${r.ing}')">❤️ Add to Favourite</button>
            <button onclick="removeSaved(${i})">❌ Remove</button>
        </div>`;
    });
}

function removeSaved(i){
    saved.splice(i,1);
    localStorage.setItem("savedRecipes", JSON.stringify(saved));
    loadSaved();
}

// ================= LOAD FAV =================
function loadFav(){
    let box = document.getElementById("favList");
    box.innerHTML = "";
    fav.forEach((r,i)=>{
        box.innerHTML += `
        <div class="card">
            <b>${r.name}</b><br>${r.ing}<br><br>
            <button onclick="removeFav(${i})">❌ Remove</button>
        </div>`;
    });
}

function removeFav(i){
    fav.splice(i,1);
    localStorage.setItem("favRecipes", JSON.stringify(fav));
    loadFav();
}

// -------- ADD INGREDIENT FROM LIST --------
function addIng(item){
    let box = document.getElementById("ing");
    if(box.value.includes(item)) return;
    box.value = box.value ? box.value + ", " + item : item;
}

// -------- ENTER KEY SUPPORT --------
function enableEnter(id, action){
    let el = document.getElementById(id);
    if(!el) return;
    el.addEventListener("keydown", function(e){
        if(e.key === "Enter"){
            e.preventDefault();
            action();
        }
    });
}

// ===== SHOW USERNAME IN HEADER =====
function showUser(){
    let u = localStorage.getItem("uname");
    if(u){
        let el = document.getElementById("username");
        if(el){
            el.innerText = "Hi, " + u;
        }
    }
}
