import { useState, useEffect, useRef } from 'react';
import { pb } from '../lib/pocketbase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faPlus, faTrash, faFireFlameCurved, faUtensils, faMugHot, faBowlRice, faMoon,
  faSpinner, faDrumstickBite, faWheatAwn, faDroplet,
  faLeaf, faPen,
  faChevronDown, faChevronUp, faClockRotateLeft,
  faDatabase, faXmark
} from '@fortawesome/free-solid-svg-icons';

const API_BASE = typeof window !== 'undefined'
  ? (window.location.hostname === 'localhost' ? 'http://209.126.77.41:8082' : '')
  : 'http://209.126.77.41:8082';

// ── BD Colombia embebida (sin depender del backend) ──
const COLOMBIAN_FOODS_DB = [{"id": "co001", "name": "Arroz blanco cocido", "kcal": 130, "p": 2.7, "c": 28.1, "f": 0.3, "fiber": 0.4, "sugar": 0, "sodium": 1, "portion": "100g", "icon": "🍚", "category": "Granos", "source": "USDA/ICBF"}, {"id": "co002", "name": "Frijoles rojos cocidos", "kcal": 127, "p": 8.7, "c": 22.8, "f": 0.5, "fiber": 7.4, "sugar": 0.3, "sodium": 2, "portion": "100g", "icon": "🫘", "category": "Granos", "source": "ICBF 2018"}, {"id": "co003", "name": "Lentejas cocidas", "kcal": 116, "p": 9.0, "c": 20.1, "f": 0.4, "fiber": 7.9, "sugar": 1.8, "sodium": 2, "portion": "100g", "icon": "🫘", "category": "Granos", "source": "ICBF 2018"}, {"id": "co004", "name": "Papa criolla", "kcal": 74, "p": 2.2, "c": 15.8, "f": 0.1, "fiber": 1.8, "sugar": 0.5, "sodium": 5, "portion": "100g", "icon": "🥔", "category": "Tubérculos", "source": "ICBF 2018"}, {"id": "co005", "name": "Papa pastusa cocida", "kcal": 77, "p": 2.0, "c": 17.0, "f": 0.1, "fiber": 2.2, "sugar": 0.8, "sodium": 6, "portion": "100g", "icon": "🥔", "category": "Tubérculos", "source": "ICBF 2018"}, {"id": "co006", "name": "Plátano maduro frito", "kcal": 212, "p": 1.2, "c": 33.5, "f": 8.4, "fiber": 1.8, "sugar": 14, "sodium": 2, "portion": "100g", "icon": "🍌", "category": "Frituras", "source": "USDA"}, {"id": "co007", "name": "Patacones fritos", "kcal": 218, "p": 1.5, "c": 35, "f": 9.0, "fiber": 2.0, "sugar": 3, "sodium": 108, "portion": "100g", "icon": "🍌", "category": "Frituras", "source": "FatSecret"}, {"id": "co008", "name": "Empanada de pipián", "kcal": 270, "p": 5.5, "c": 36, "f": 12, "fiber": 2, "sugar": 1, "sodium": 290, "portion": "1 und (80g)", "icon": "🥟", "category": "Mecato", "source": "FatSecret"}, {"id": "co009", "name": "Empanada de carne", "kcal": 295, "p": 10, "c": 34, "f": 13, "fiber": 1.5, "sugar": 1, "sodium": 340, "portion": "1 und (90g)", "icon": "🥟", "category": "Mecato", "source": "FatSecret"}, {"id": "co010", "name": "Arepa de maíz", "kcal": 198, "p": 4.7, "c": 41.8, "f": 1.4, "fiber": 2.3, "sugar": 0.5, "sodium": 421, "portion": "1 und (100g)", "icon": "🫓", "category": "Arepas", "source": "ICBF 2018"}, {"id": "co011", "name": "Arepa con queso", "kcal": 262, "p": 9.8, "c": 35, "f": 9, "fiber": 1.5, "sugar": 1, "sodium": 488, "portion": "1 und (110g)", "icon": "🫓", "category": "Arepas", "source": "FatSecret"}, {"id": "co012", "name": "Arepa boyacense", "kcal": 245, "p": 8.2, "c": 34, "f": 8.5, "fiber": 1.2, "sugar": 2, "sodium": 310, "portion": "1 und (100g)", "icon": "🫓", "category": "Arepas", "source": "FatSecret"}, {"id": "co013", "name": "Bandeja paisa completa", "kcal": 1900, "p": 75, "c": 180, "f": 85, "fiber": 18, "sugar": 10, "sodium": 2200, "portion": "1 plato ~700g", "icon": "🍽️", "category": "Platos Fuertes", "source": "Revista Diners/ICBF"}, {"id": "co014", "name": "Sancocho de gallina", "kcal": 870, "p": 55, "c": 92, "f": 22, "fiber": 6, "sugar": 4, "sodium": 980, "portion": "1 plato ~500ml", "icon": "🍲", "category": "Sopas", "source": "Revista Diners"}, {"id": "co015", "name": "Ajiaco santafereño (100g)", "kcal": 69, "p": 6.4, "c": 9.1, "f": 0.8, "fiber": 2.2, "sugar": 1, "sodium": 248, "portion": "100g", "icon": "🍲", "category": "Sopas", "source": "ICBF Oficial PDF"}, {"id": "co016", "name": "Ajiaco santafereño (1 plato)", "kcal": 1296, "p": 32, "c": 62, "f": 12, "fiber": 8, "sugar": 4, "sodium": 920, "portion": "1 plato ~600ml", "icon": "🍲", "category": "Sopas", "source": "Revista Diners"}, {"id": "co017", "name": "Carne sudada", "kcal": 185, "p": 26, "c": 5, "f": 8, "fiber": 0.8, "sugar": 2, "sodium": 380, "portion": "150g", "icon": "🥩", "category": "Carnes", "source": "FatSecret"}, {"id": "co018", "name": "Carne frita", "kcal": 270, "p": 29, "c": 2, "f": 17, "fiber": 0, "sugar": 0, "sodium": 350, "portion": "150g", "icon": "🥩", "category": "Carnes", "source": "USDA"}, {"id": "co019", "name": "Pollo sudado", "kcal": 175, "p": 24, "c": 4, "f": 7, "fiber": 0.4, "sugar": 1.2, "sodium": 360, "portion": "150g", "icon": "🍗", "category": "Carnes", "source": "FatSecret"}, {"id": "co020", "name": "Pollo asado", "kcal": 215, "p": 29, "c": 0, "f": 11, "fiber": 0, "sugar": 0, "sodium": 290, "portion": "150g", "icon": "🍗", "category": "Carnes", "source": "USDA"}, {"id": "co021", "name": "Chicharrón de cerdo", "kcal": 544, "p": 28, "c": 0, "f": 48, "fiber": 0, "sugar": 0, "sodium": 620, "portion": "100g", "icon": "🥓", "category": "Carnes", "source": "USDA"}, {"id": "co022", "name": "Lechona (1 porción)", "kcal": 754, "p": 52, "c": 42, "f": 38, "fiber": 3, "sugar": 2, "sodium": 1200, "portion": "1 porción ~300g", "icon": "🐷", "category": "Carnes", "source": "Revista Diners/ICBF"}, {"id": "co023", "name": "Trucha asada", "kcal": 182, "p": 27, "c": 0, "f": 8, "fiber": 0, "sugar": 0, "sodium": 280, "portion": "150g", "icon": "🐟", "category": "Pescados", "source": "USDA"}, {"id": "co024", "name": "Mojarra frita (1 plato)", "kcal": 1090, "p": 52, "c": 120, "f": 35, "fiber": 5, "sugar": 3, "sodium": 1400, "portion": "1 plato ~450g", "icon": "🐟", "category": "Pescados", "source": "Revista Diners"}, {"id": "co025", "name": "Huevos fritos (2)", "kcal": 185, "p": 12.6, "c": 0.7, "f": 14.4, "fiber": 0, "sugar": 0.4, "sodium": 280, "portion": "2 unidades", "icon": "🍳", "category": "Huevos", "source": "USDA"}, {"id": "co026", "name": "Huevos revueltos (2)", "kcal": 200, "p": 13, "c": 2, "f": 15, "fiber": 0, "sugar": 1, "sodium": 310, "portion": "2 unidades", "icon": "🍳", "category": "Huevos", "source": "USDA"}, {"id": "co027", "name": "Huevo cocido", "kcal": 78, "p": 6.3, "c": 0.6, "f": 5.3, "fiber": 0, "sugar": 0.6, "sodium": 62, "portion": "1 und (50g)", "icon": "🥚", "category": "Huevos", "source": "USDA"}, {"id": "co028", "name": "Aguacate hass", "kcal": 160, "p": 2, "c": 8.5, "f": 14.7, "fiber": 6.7, "sugar": 0.7, "sodium": 7, "portion": "100g", "icon": "🥑", "category": "Frutas", "source": "USDA"}, {"id": "co029", "name": "Papas fritas caseras", "kcal": 312, "p": 3.4, "c": 41, "f": 15, "fiber": 3, "sugar": 0.5, "sodium": 15, "portion": "150g", "icon": "🍟", "category": "Frituras", "source": "USDA"}, {"id": "co030", "name": "Ensalada verde", "kcal": 20, "p": 1.5, "c": 3.5, "f": 0.2, "fiber": 1.8, "sugar": 1.5, "sodium": 10, "portion": "100g", "icon": "🥗", "category": "Ensaladas", "source": "USDA"}, {"id": "co031", "name": "Tamal tolimense", "kcal": 1430, "p": 45, "c": 120, "f": 75, "fiber": 8, "sugar": 4, "sodium": 1600, "portion": "1 und ~350g", "icon": "🫔", "category": "Platos Fuertes", "source": "Revista Diners/ICBF"}, {"id": "co032", "name": "Changua", "kcal": 195, "p": 9.8, "c": 18, "f": 9, "fiber": 0.2, "sugar": 8, "sodium": 380, "portion": "350ml", "icon": "🍲", "category": "Sopas", "source": "FatSecret"}, {"id": "co033", "name": "Caldo de costilla", "kcal": 120, "p": 12, "c": 10, "f": 4, "fiber": 0.8, "sugar": 1, "sodium": 520, "portion": "350ml", "icon": "🍲", "category": "Sopas", "source": "FatSecret"}, {"id": "co034", "name": "Mondongo (1 plato)", "kcal": 510, "p": 35, "c": 40, "f": 18, "fiber": 4, "sugar": 3, "sodium": 860, "portion": "1 plato ~400ml", "icon": "🍲", "category": "Sopas", "source": "Revista Diners"}, {"id": "co035", "name": "Sopa de fideos", "kcal": 155, "p": 5.5, "c": 28, "f": 2, "fiber": 1.2, "sugar": 1, "sodium": 410, "portion": "350ml", "icon": "🍝", "category": "Sopas", "source": "FatSecret"}, {"id": "co036", "name": "Arroz con pollo (1 plato)", "kcal": 774, "p": 42, "c": 92, "f": 22, "fiber": 3, "sugar": 2, "sodium": 820, "portion": "1 plato ~400g", "icon": "🍚", "category": "Platos Fuertes", "source": "Revista Diners"}, {"id": "co037", "name": "Pastel de pollo", "kcal": 385, "p": 20, "c": 42, "f": 15, "fiber": 2, "sugar": 3, "sodium": 540, "portion": "200g", "icon": "🥧", "category": "Platos Fuertes", "source": "FatSecret"}, {"id": "co038", "name": "Pandebono (2 und)", "kcal": 290, "p": 7.5, "c": 42, "f": 10, "fiber": 0.5, "sugar": 2.5, "sodium": 230, "portion": "80g", "icon": "🫓", "category": "Pan", "source": "FatSecret"}, {"id": "co039", "name": "Almojábana (2 und)", "kcal": 310, "p": 9, "c": 38, "f": 13, "fiber": 0.4, "sugar": 3, "sodium": 250, "portion": "80g", "icon": "🫓", "category": "Pan", "source": "FatSecret"}, {"id": "co040", "name": "Buñuelo (2 und)", "kcal": 462, "p": 6, "c": 48, "f": 26, "fiber": 0.5, "sugar": 5, "sodium": 320, "portion": "80g", "icon": "🍩", "category": "Pan", "source": "Revista Diners"}, {"id": "co041", "name": "Pan aliñado (2 und)", "kcal": 265, "p": 6.5, "c": 50, "f": 4.5, "fiber": 1.5, "sugar": 4, "sodium": 370, "portion": "80g", "icon": "🍞", "category": "Pan", "source": "FatSecret"}, {"id": "co042", "name": "Pan hojaldrado", "kcal": 415, "p": 6, "c": 40, "f": 26, "fiber": 1, "sugar": 3, "sodium": 330, "portion": "100g", "icon": "🥐", "category": "Pan", "source": "USDA"}, {"id": "co043", "name": "Chorizo colombiano", "kcal": 368, "p": 19, "c": 3.5, "f": 31, "fiber": 0, "sugar": 1.5, "sodium": 760, "portion": "100g", "icon": "🌭", "category": "Carnes", "source": "FatSecret"}, {"id": "co044", "name": "Morcilla", "kcal": 378, "p": 14.5, "c": 19, "f": 28, "fiber": 1, "sugar": 3, "sodium": 810, "portion": "100g", "icon": "🌭", "category": "Carnes", "source": "ICBF"}, {"id": "co045", "name": "Sobrebarriga al horno", "kcal": 238, "p": 31, "c": 3, "f": 11, "fiber": 0.3, "sugar": 1.5, "sodium": 480, "portion": "150g", "icon": "🥩", "category": "Carnes", "source": "FatSecret"}, {"id": "co046", "name": "Posta negra cartagenera", "kcal": 295, "p": 34, "c": 12, "f": 13, "fiber": 0.8, "sugar": 7, "sodium": 460, "portion": "200g", "icon": "🥩", "category": "Carnes", "source": "FatSecret"}, {"id": "co047", "name": "Arroz paisa", "kcal": 142, "p": 2.8, "c": 30, "f": 1.8, "fiber": 0.4, "sugar": 0.3, "sodium": 210, "portion": "100g", "icon": "🍚", "category": "Granos", "source": "ICBF"}, {"id": "co048", "name": "Hamburguesa casera", "kcal": 495, "p": 27, "c": 40, "f": 23, "fiber": 2, "sugar": 5, "sodium": 750, "portion": "200g", "icon": "🍔", "category": "Internacional", "source": "USDA"}, {"id": "co049", "name": "Calentado antioqueño", "kcal": 362, "p": 18, "c": 50, "f": 9, "fiber": 5.5, "sugar": 2, "sodium": 550, "portion": "300g", "icon": "🍽️", "category": "Platos Fuertes", "source": "FatSecret"}, {"id": "co050", "name": "Perro caliente", "kcal": 350, "p": 13, "c": 36, "f": 17, "fiber": 1.5, "sugar": 5, "sodium": 790, "portion": "1 und ~150g", "icon": "🌭", "category": "Internacional", "source": "FatSecret"}, {"id": "co051", "name": "Burrito", "kcal": 480, "p": 21, "c": 56, "f": 17, "fiber": 4, "sugar": 4, "sodium": 860, "portion": "200g", "icon": "🌯", "category": "Internacional", "source": "USDA"}, {"id": "co052", "name": "Tacos 2 piezas", "kcal": 310, "p": 15, "c": 34, "f": 12, "fiber": 3, "sugar": 2.5, "sodium": 560, "portion": "2 tacos 160g", "icon": "🌮", "category": "Internacional", "source": "USDA"}, {"id": "co053", "name": "Enchiladas", "kcal": 440, "p": 19, "c": 46, "f": 19, "fiber": 4, "sugar": 4.5, "sodium": 890, "portion": "200g", "icon": "🫔", "category": "Internacional", "source": "USDA"}, {"id": "co054", "name": "Pizza margarita (2 porciones)", "kcal": 470, "p": 19, "c": 58, "f": 16, "fiber": 2.8, "sugar": 5.5, "sodium": 900, "portion": "200g", "icon": "🍕", "category": "Internacional", "source": "USDA"}, {"id": "co055", "name": "Salchipapas", "kcal": 510, "p": 15, "c": 55, "f": 26, "fiber": 3, "sugar": 2, "sodium": 830, "portion": "300g", "icon": "🍟", "category": "Frituras", "source": "FatSecret"}, {"id": "co056", "name": "Natilla colombiana", "kcal": 298, "p": 5, "c": 58, "f": 6, "fiber": 0, "sugar": 44, "sodium": 75, "portion": "150g", "icon": "🍮", "category": "Postres", "source": "FatSecret"}, {"id": "co057", "name": "Arroz con leche", "kcal": 152, "p": 4, "c": 28, "f": 3, "fiber": 0.2, "sugar": 14, "sodium": 55, "portion": "150g", "icon": "🍚", "category": "Postres", "source": "USDA"}, {"id": "co058", "name": "Bocadillo veleño", "kcal": 321, "p": 0.4, "c": 80.8, "f": 0.1, "fiber": 1.2, "sugar": 78, "sodium": 4, "portion": "80g", "icon": "🍬", "category": "Mecato", "source": "ICBF 2018"}, {"id": "co059", "name": "Obleas con arequipe", "kcal": 372, "p": 4.8, "c": 70, "f": 8.5, "fiber": 0.4, "sugar": 52, "sodium": 88, "portion": "100g", "icon": "🍪", "category": "Mecato", "source": "FatSecret"}, {"id": "co060", "name": "Chocolate caliente", "kcal": 168, "p": 5, "c": 26, "f": 5.5, "fiber": 1.8, "sugar": 20, "sodium": 78, "portion": "250ml", "icon": "☕", "category": "Bebidas", "source": "FatSecret"}, {"id": "co061", "name": "Agua de panela con limón", "kcal": 98, "p": 0.1, "c": 25, "f": 0, "fiber": 0, "sugar": 24, "sodium": 4, "portion": "250ml", "icon": "🥤", "category": "Bebidas", "source": "FatSecret"}, {"id": "co062", "name": "Aguapanela con queso", "kcal": 218, "p": 6.5, "c": 36, "f": 6.5, "fiber": 0, "sugar": 32, "sodium": 125, "portion": "300ml", "icon": "🥛", "category": "Bebidas", "source": "FatSecret"}, {"id": "co063", "name": "Jugo de lulo natural", "kcal": 38, "p": 0.7, "c": 8.5, "f": 0.3, "fiber": 1, "sugar": 6.5, "sodium": 3, "portion": "250ml", "icon": "🥤", "category": "Bebidas", "source": "ICBF 2018"}, {"id": "co064", "name": "Jugo de maracuyá natural", "kcal": 75, "p": 0.8, "c": 17, "f": 0.4, "fiber": 0.4, "sugar": 14, "sodium": 2, "portion": "250ml", "icon": "🥤", "category": "Bebidas", "source": "USDA"}, {"id": "co065", "name": "Jugo de mora natural", "kcal": 50, "p": 0.6, "c": 11, "f": 0.2, "fiber": 1.5, "sugar": 9, "sodium": 2, "portion": "250ml", "icon": "🥤", "category": "Bebidas", "source": "ICBF 2018"}, {"id": "co066", "name": "Jugo de naranja natural", "kcal": 45, "p": 0.7, "c": 10, "f": 0.2, "fiber": 0.2, "sugar": 8.4, "sodium": 1, "portion": "250ml", "icon": "🍊", "category": "Bebidas", "source": "USDA"}, {"id": "co067", "name": "Sopa de verduras", "kcal": 72, "p": 3, "c": 14, "f": 1, "fiber": 2.5, "sugar": 3, "sodium": 360, "portion": "350ml", "icon": "🍲", "category": "Sopas", "source": "USDA"}, {"id": "co068", "name": "Tinto (café negro)", "kcal": 2, "p": 0.3, "c": 0, "f": 0, "fiber": 0, "sugar": 0, "sodium": 3, "portion": "150ml", "icon": "☕", "category": "Bebidas", "source": "USDA"}, {"id": "co069", "name": "Café con leche", "kcal": 80, "p": 3.8, "c": 8, "f": 3.2, "fiber": 0, "sugar": 7.5, "sodium": 58, "portion": "200ml", "icon": "☕", "category": "Bebidas", "source": "USDA"}, {"id": "co070", "name": "Coca-Cola 350ml", "kcal": 140, "p": 0, "c": 39, "f": 0, "fiber": 0, "sugar": 39, "sodium": 45, "portion": "350ml", "icon": "🥤", "category": "Bebidas", "source": "Coca-Cola oficial"}, {"id": "co071", "name": "Coca-Cola Zero 350ml", "kcal": 1, "p": 0, "c": 0.1, "f": 0, "fiber": 0, "sugar": 0, "sodium": 40, "portion": "350ml", "icon": "🥤", "category": "Bebidas", "source": "Coca-Cola oficial"}, {"id": "co072", "name": "Coca-Cola Zero 1.35L", "kcal": 5, "p": 0, "c": 0.5, "f": 0, "fiber": 0, "sugar": 0, "sodium": 155, "portion": "1.35L", "icon": "🥤", "category": "Bebidas", "source": "Coca-Cola oficial"}, {"id": "co073", "name": "Cerveza 350ml", "kcal": 154, "p": 1.3, "c": 12.6, "f": 0, "fiber": 0, "sugar": 0, "sodium": 14, "portion": "350ml", "icon": "🍺", "category": "Bebidas", "source": "USDA"}, {"id": "co074", "name": "Queso blanco campesino", "kcal": 264, "p": 17, "c": 3.2, "f": 20, "fiber": 0, "sugar": 2, "sodium": 490, "portion": "100g", "icon": "🧀", "category": "Lácteos", "source": "ICBF 2018"}, {"id": "co075", "name": "Queso costeño", "kcal": 305, "p": 19, "c": 2, "f": 24, "fiber": 0, "sugar": 1, "sodium": 660, "portion": "100g", "icon": "🧀", "category": "Lácteos", "source": "FatSecret"}, {"id": "co076", "name": "Yogur natural", "kcal": 61, "p": 3.5, "c": 4.7, "f": 3.3, "fiber": 0, "sugar": 4.7, "sodium": 46, "portion": "100g", "icon": "🥛", "category": "Lácteos", "source": "USDA"}, {"id": "co077", "name": "Leche entera", "kcal": 61, "p": 3.2, "c": 4.8, "f": 3.3, "fiber": 0, "sugar": 5.1, "sodium": 44, "portion": "100ml", "icon": "🥛", "category": "Lácteos", "source": "USDA"}, {"id": "co078", "name": "Yogurt griego natural", "kcal": 97, "p": 9, "c": 3.6, "f": 5, "fiber": 0, "sugar": 3.2, "sodium": 35, "portion": "100g", "icon": "🥛", "category": "Lácteos", "source": "USDA"}, {"id": "co079", "name": "Ensalada de frutas", "kcal": 65, "p": 0.8, "c": 15, "f": 0.3, "fiber": 2, "sugar": 13, "sodium": 4, "portion": "200g", "icon": "🍓", "category": "Frutas", "source": "USDA"}, {"id": "co080", "name": "Mango tommy", "kcal": 60, "p": 0.8, "c": 15, "f": 0.4, "fiber": 1.6, "sugar": 13.7, "sodium": 2, "portion": "150g", "icon": "🥭", "category": "Frutas", "source": "USDA/ICBF"}, {"id": "co081", "name": "Banano", "kcal": 89, "p": 1.1, "c": 22.8, "f": 0.3, "fiber": 2.6, "sugar": 12.2, "sodium": 1, "portion": "100g", "icon": "🍌", "category": "Frutas", "source": "USDA"}, {"id": "co082", "name": "Papaya", "kcal": 43, "p": 0.5, "c": 10.8, "f": 0.3, "fiber": 1.7, "sugar": 7.8, "sodium": 8, "portion": "100g", "icon": "🍈", "category": "Frutas", "source": "USDA"}, {"id": "co083", "name": "Granadilla", "kcal": 97, "p": 2.2, "c": 23.4, "f": 0.7, "fiber": 10.4, "sugar": 11.2, "sodium": 28, "portion": "100g", "icon": "🍊", "category": "Frutas", "source": "USDA"}, {"id": "co084", "name": "Sandía", "kcal": 30, "p": 0.6, "c": 7.5, "f": 0.2, "fiber": 0.4, "sugar": 6.2, "sodium": 1, "portion": "100g", "icon": "🍉", "category": "Frutas", "source": "USDA"}, {"id": "co085", "name": "Guanábana", "kcal": 66, "p": 1, "c": 16.8, "f": 0.3, "fiber": 3.3, "sugar": 13.5, "sodium": 14, "portion": "100g", "icon": "🍈", "category": "Frutas", "source": "USDA"}, {"id": "co086", "name": "Melón", "kcal": 34, "p": 0.8, "c": 8.1, "f": 0.2, "fiber": 0.9, "sugar": 7.9, "sodium": 16, "portion": "100g", "icon": "🍈", "category": "Frutas", "source": "USDA"}, {"id": "co087", "name": "Cholado caleño", "kcal": 255, "p": 1, "c": 62, "f": 1, "fiber": 0.8, "sugar": 55, "sodium": 12, "portion": "300g", "icon": "🍧", "category": "Postres", "source": "FatSecret"}, {"id": "co088", "name": "Trululu", "kcal": 355, "p": 0, "c": 90, "f": 0, "fiber": 0, "sugar": 88, "sodium": 8, "portion": "1 und (35g)", "icon": "🍭", "category": "Mecato", "source": "Etiqueta producto"}, {"id": "co089", "name": "Galletas Festival", "kcal": 483, "p": 6, "c": 68, "f": 21, "fiber": 2, "sugar": 29, "sodium": 315, "portion": "100g", "icon": "🍪", "category": "Mecato", "source": "Etiqueta Noel"}, {"id": "co090", "name": "Cazuela de mariscos", "kcal": 985, "p": 60, "c": 90, "f": 38, "fiber": 3, "sugar": 5, "sodium": 1400, "portion": "1 plato ~450g", "icon": "🦐", "category": "Sopas", "source": "FatSecret"}, {"id": "co091", "name": "Sushi 3 piezas maki", "kcal": 120, "p": 4.5, "c": 21, "f": 1.8, "fiber": 0.8, "sugar": 1.5, "sodium": 235, "portion": "3 piezas ~65g", "icon": "🍣", "category": "Internacional", "source": "USDA"}, {"id": "co092", "name": "Sushi 8 piezas maki", "kcal": 320, "p": 12, "c": 56, "f": 5, "fiber": 2, "sugar": 4, "sodium": 620, "portion": "8 piezas ~175g", "icon": "🍣", "category": "Internacional", "source": "USDA"}, {"id": "co093", "name": "Sopa de pasta", "kcal": 155, "p": 5.8, "c": 27, "f": 2.2, "fiber": 1.3, "sugar": 1, "sodium": 405, "portion": "350ml", "icon": "🍝", "category": "Sopas", "source": "USDA"}, {"id": "co094", "name": "Refajo colombiano", "kcal": 180, "p": 0.7, "c": 28, "f": 0, "fiber": 0, "sugar": 16, "sodium": 28, "portion": "350ml", "icon": "🍺", "category": "Bebidas", "source": "FatSecret"}, {"id": "co095", "name": "Todo Rico", "kcal": 498, "p": 5, "c": 60, "f": 26, "fiber": 1.5, "sugar": 33, "sodium": 175, "portion": "100g", "icon": "🍫", "category": "Mecato", "source": "Etiqueta Noel"}, {"id": "co096", "name": "Chocolatina Jet", "kcal": 535, "p": 6.5, "c": 57, "f": 30, "fiber": 2.1, "sugar": 46, "sodium": 58, "portion": "100g", "icon": "🍫", "category": "Mecato", "source": "Etiqueta Jet"}, {"id": "co097", "name": "Burbuja Jet", "kcal": 522, "p": 5, "c": 60, "f": 28, "fiber": 1, "sugar": 50, "sodium": 52, "portion": "100g", "icon": "🍫", "category": "Mecato", "source": "Etiqueta Jet"}, {"id": "co098", "name": "Mazorca asada", "kcal": 86, "p": 3.2, "c": 19, "f": 1.2, "fiber": 2.7, "sugar": 3.2, "sodium": 15, "portion": "1 mazorca ~150g", "icon": "🌽", "category": "Verduras", "source": "USDA"}, {"id": "co099", "name": "Plátano asado", "kcal": 122, "p": 1.3, "c": 31.9, "f": 0.4, "fiber": 2.3, "sugar": 17, "sodium": 4, "portion": "100g", "icon": "🍌", "category": "Frutas", "source": "USDA"}, {"id": "co100", "name": "Arroz con fideos", "kcal": 148, "p": 3.2, "c": 31, "f": 1.5, "fiber": 0.5, "sugar": 0.3, "sodium": 220, "portion": "100g", "icon": "🍚", "category": "Granos", "source": "FatSecret"}];

// EVA Unit-02 palette — red/yellow on cream
const U02 = {
  red:    '#d30000',
  yellow: '#ffb700',
  purple: '#5e227f',
  cream:  '#f4efe6',
  dark:   '#1a0a0a',
};

const MEAL_CFG = {
  breakfast: { label:'Desayuno',   icon:faMugHot,   color:U02.yellow, border:'#ffb700' },
  lunch:     { label:'Almuerzo',   icon:faBowlRice, color:U02.red,    border:'#d30000' },
  dinner:    { label:'Cena',       icon:faMoon,      color:U02.purple, border:'#5e227f' },
  snacks:    { label:'Aperitivos', icon:faUtensils,  color:'#16a34a',  border:'#16a34a' },
};

export default function NutritionModule({ data, update }) {
  const nData = data?.nutrition || {};
  const getMeal = (m) => Array.isArray(nData[m]) ? nData[m] : [];
  const meals = { breakfast:getMeal('breakfast'), lunch:getMeal('lunch'), dinner:getMeal('dinner'), snacks:getMeal('snacks') };
  const [activeMeal, setActiveMeal] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history,     setHistory]     = useState([]);
  const [loadingHist, setLoadingHist] = useState(false);

  const loadHistory = async () => {
    if (showHistory) { setShowHistory(false); return; }
    setShowHistory(true);
    if (history.length > 0) return;
    setLoadingHist(true);
    try {
      const user = pb.authStore.model;
      if (!user) return;
      const rec = await pb.collection('logs').getList(1, 14, {
        filter:`user="${user.id}"`, sort:'-date', requestKey:null
      });
      setHistory(rec.items || []);
    } catch {}
    setLoadingHist(false);
  };

  const addFood    = (k, food) => update('nutrition', { ...nData, [k]: [...meals[k], food] });
  const removeFood = (k, i)    => update('nutrition', { ...nData, [k]: meals[k].filter((_,j)=>j!==i) });

  const sum = (arr, k) => arr.reduce((a,x) => a+(Number(x[k])||0), 0);
  const all = [...meals.breakfast,...meals.lunch,...meals.dinner,...(meals.snacks||[])];
  const totalKcal  = Math.round(sum(all,'kcal'));
  const totalP     = Math.round(sum(all,'p'));
  const totalC     = Math.round(sum(all,'c'));
  const totalF     = Math.round(sum(all,'f'));
  const totalFiber = Math.round(sum(all,'fiber')*10)/10;

  return (
    <div style={{ background:U02.cream, border:`2px solid ${U02.red}`, fontFamily:"'Roboto Condensed',sans-serif" }}
      className="flex flex-col relative shadow-lg mb-8">

      {/* ── Franja inferior ── */}
      <div className="h-3 w-full order-last"
        style={{ background:`repeating-linear-gradient(-45deg,${U02.red} 0,${U02.red} 10px,${U02.yellow} 10px,${U02.yellow} 20px)` }} />

      <div className="p-5 md:p-6 flex flex-col gap-5">

        {/* HEADER */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 pb-4"
          style={{ borderBottom:`2px solid ${U02.yellow}` }}>
          <div>
            <h2 className="text-2xl font-black tracking-[0.3em] flex items-center gap-2"
              style={{ color:U02.red }}>
              UNIT-02 <span style={{ color:U02.yellow }}>///</span> NUTRITION
            </h2>
            <div className="flex gap-2 mt-2 flex-wrap">
              {[
                {icon:faDrumstickBite, color:'#16a34a', label:'P', val:totalP,     unit:'g'},
                {icon:faWheatAwn,      color:'#d97706', label:'C', val:totalC,     unit:'g'},
                {icon:faDroplet,       color:'#2563eb', label:'F', val:totalF,     unit:'g'},
                {icon:faLeaf,          color:'#059669', label:'Fibra', val:totalFiber, unit:'g'},
              ].map(m => (
                <span key={m.label} className="text-[9px] font-black px-2 py-1 flex items-center gap-1.5"
                  style={{ background:'rgba(0,0,0,0.06)', border:`1px solid rgba(0,0,0,0.1)`, color:'#1a0a0a' }}>
                  <FontAwesomeIcon icon={m.icon} style={{color:m.color}} />
                  <span style={{color:m.color}}>{m.label}:</span> {m.val}{m.unit}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadHistory}
              className="px-4 py-2.5 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all"
              style={{ border:`2px solid ${U02.yellow}`, color:U02.yellow, background:'transparent' }}
              onMouseEnter={e=>{e.currentTarget.style.background=U02.yellow;e.currentTarget.style.color='#000'}}
              onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color=U02.yellow}}>
              <FontAwesomeIcon icon={faClockRotateLeft} />
              Historial
              <FontAwesomeIcon icon={showHistory ? faChevronUp : faChevronDown} className="text-[8px]" />
            </button>
            <div className="px-5 py-2.5 font-black tracking-widest flex items-center gap-2 text-lg"
              style={{ background:U02.red, color:'#fff', border:`2px solid #a00000`, boxShadow:`0 0 12px rgba(211,0,0,0.3)` }}>
              <FontAwesomeIcon icon={faFireFlameCurved} style={{color:U02.yellow}} />
              {totalKcal} <span className="text-[10px] tracking-[0.2em]">KCAL</span>
            </div>
          </div>
        </div>

        {/* HISTORIAL */}
        {showHistory && (
          <HistoryPanel history={history} loading={loadingHist} today={data?.date} colors={U02} />
        )}

        {/* MEAL PANELS — estilo MFP: tabla con secciones */}
        <div style={{ border:`1px solid rgba(0,0,0,0.12)` }}>
          {/* Cabecera tabla */}
          <div className="grid text-[9px] font-black uppercase tracking-widest px-4 py-2"
            style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
              background:U02.red, color:'#fff' }}>
            <span>ALIMENTO</span>
            <span className="text-center">KCAL</span>
            <span className="text-center">PROT</span>
            <span className="text-center">CARBS</span>
            <span className="text-center">GRASAS</span>
            <span className="text-center">FIBRA</span>
            <span></span>
          </div>

          {/* Cada comida */}
          {Object.entries(MEAL_CFG).map(([key, cfg]) => (
            <MealSection
              key={key}
              mealKey={key}
              config={cfg}
              items={meals[key]}
              isActive={activeMeal === key}
              onToggle={() => setActiveMeal(activeMeal===key ? null : key)}
              onAdd={food => addFood(key, food)}
              onRemove={i => removeFood(key, i)}
              colors={U02}
            />
          ))}

          {/* Totales */}
          <div className="grid items-center px-4 py-3 text-[10px] font-black"
            style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
              background:`rgba(211,0,0,0.08)`, borderTop:`2px solid ${U02.red}` }}>
            <span style={{color:U02.red}} className="uppercase tracking-widest">TOTALES</span>
            <span className="text-center font-black" style={{color:U02.red}}>{totalKcal}</span>
            <span className="text-center" style={{color:'#16a34a'}}>{totalP}g</span>
            <span className="text-center" style={{color:'#d97706'}}>{totalC}g</span>
            <span className="text-center" style={{color:'#2563eb'}}>{totalF}g</span>
            <span className="text-center" style={{color:'#059669'}}>{totalFiber}g</span>
            <span></span>
          </div>

          {/* Objetivos diarios (estáticos por ahora) */}
          <div className="grid items-center px-4 py-2 text-[9px] font-bold"
            style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
              background:U02.cream, borderTop:`1px solid rgba(0,0,0,0.1)` }}>
            <span className="text-stone-500 uppercase tracking-wider">OBJETIVO</span>
            <span className="text-center text-stone-400">2000</span>
            <span className="text-center text-stone-400">150g</span>
            <span className="text-center text-stone-400">250g</span>
            <span className="text-center text-stone-400">65g</span>
            <span className="text-center text-stone-400">25g</span>
            <span></span>
          </div>

          {/* Restante */}
          <div className="grid items-center px-4 py-2 text-[9px] font-bold"
            style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
              background:'rgba(0,0,0,0.04)', borderTop:`1px solid rgba(0,0,0,0.06)` }}>
            <span className="uppercase tracking-wider" style={{color:U02.red}}>RESTANTE</span>
            {[{t:2000,v:totalKcal},{t:150,v:totalP},{t:250,v:totalC},{t:65,v:totalF},{t:25,v:totalFiber}].map((x,i) => {
              const rem = x.t - x.v;
              const col = rem >= 0 ? '#16a34a' : '#d30000';
              return <span key={i} className="text-center font-black" style={{color:col}}>{rem >= 0 ? rem : rem}</span>;
            })}
            <span></span>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ── MEAL SECTION ── */
function MealSection({ mealKey, config, items, isActive, onToggle, onAdd, onRemove, colors }) {
  const kcal  = Math.round(items.reduce((a,x)=>a+(Number(x.kcal)||0),0));
  const p     = Math.round(items.reduce((a,x)=>a+(Number(x.p)||0),0));
  const c     = Math.round(items.reduce((a,x)=>a+(Number(x.c)||0),0));
  const f     = Math.round(items.reduce((a,x)=>a+(Number(x.f)||0),0));
  const fiber = Math.round(items.reduce((a,x)=>a+(Number(x.fiber)||0),0)*10)/10;

  return (
    <div style={{ borderTop:`1px solid rgba(0,0,0,0.08)` }}>
      {/* Sección header */}
      <div className="flex items-center px-4 py-2.5 cursor-pointer"
        style={{ background:`${config.color}12`, borderLeft:`4px solid ${config.color}` }}
        onClick={onToggle}>
        <FontAwesomeIcon icon={config.icon} style={{ color:config.color }} className="mr-2 text-sm" />
        <span className="font-black text-xs uppercase tracking-wider flex-1" style={{ color:config.color }}>
          {config.label}
        </span>
        <span className="text-[10px] font-black mr-4" style={{ color:config.color }}>{kcal} kcal</span>
        <button className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 px-3 py-1 transition-all"
          style={{ border:`1px solid ${config.color}`, color:config.color, background:'transparent' }}
          onMouseEnter={e=>{e.currentTarget.style.background=config.color;e.currentTarget.style.color='#fff'}}
          onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color=config.color}}>
          <FontAwesomeIcon icon={isActive ? faChevronUp : faPlus} />
          {isActive ? 'Cerrar' : 'Agregar'}
        </button>
      </div>

      {/* Buscador */}
      {isActive && <FoodSearch onAdd={onAdd} mealColor={config.color} />}

      {/* Alimentos en tabla */}
      {items.map((food, i) => (
        <div key={`${food.name}-${i}`}
          className="grid items-center px-4 py-2 text-xs"
          style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
            borderTop:`1px solid rgba(0,0,0,0.05)`,
            background: i%2===0 ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)' }}>
          <span className="font-bold text-stone-800 truncate pr-2 flex items-center gap-1.5">
            <span className="text-base">{food.icon||'🍽️'}</span>
            <span className="truncate" title={food.name}>{food.name}</span>
          </span>
          <span className="text-center font-black" style={{color:U02.red}}>{food.kcal}</span>
          <span className="text-center text-stone-600">{food.p}g</span>
          <span className="text-center text-stone-600">{food.c}g</span>
          <span className="text-center text-stone-600">{food.f}g</span>
          <span className="text-center text-stone-500">{food.fiber||0}g</span>
          <button onClick={() => onRemove(i)}
            className="flex items-center justify-center w-7 h-7 transition-colors text-stone-300 hover:text-red-600">
            <FontAwesomeIcon icon={faTrash} className="text-[10px]" />
          </button>
        </div>
      ))}

      {/* Subtotal de la comida */}
      {items.length > 0 && (
        <div className="grid items-center px-4 py-1.5 text-[9px] font-black"
          style={{ gridTemplateColumns:'1fr 70px 70px 70px 70px 70px 36px',
            background:`${config.color}08`, borderTop:`1px solid ${config.color}33` }}>
          <span style={{color:config.color}}>SUBTOTAL</span>
          <span className="text-center" style={{color:config.color}}>{kcal}</span>
          <span className="text-center text-stone-500">{p}g</span>
          <span className="text-center text-stone-500">{c}g</span>
          <span className="text-center text-stone-500">{f}g</span>
          <span className="text-center text-stone-500">{fiber}g</span>
          <span></span>
        </div>
      )}
    </div>
  );
}

/* ── FOOD SEARCH ── */
function FoodSearch({ onAdd, mealColor }) {
  const [query,      setQuery]      = useState('');
  const [results,    setResults]    = useState([]);
  const [searching,  setSearching]  = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [tab,        setTab]        = useState('local'); // local | scrape
  const [manual,     setManual]     = useState({ name:'',kcal:'',p:'',c:'',f:'',fiber:'',sugar:'',sodium:'',portion:'100g' });
  const timer = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSearching(true);
      try {
        // Buscar primero en BD local embebida
        const q = query.toLowerCase();
        const local = COLOMBIAN_FOODS_DB.filter(f => 
          f.name.toLowerCase().includes(q) || 
          (f.category && f.category.toLowerCase().includes(q))
        ).slice(0, 12);
        
        if (local.length > 0) {
          setResults(local.map(f => ({...f, source: f.source || '🇨🇴 BD Colombia'})));
        } else {
          // Fallback al API si no hay resultados locales
          try {
            const endpoint = `${API_BASE}/api/food/local?q=${encodeURIComponent(query)}`;
            const res = await fetch(endpoint, {signal: AbortSignal.timeout(3000)});
            const data = await res.json();
            setResults(Array.isArray(data) ? data : []);
          } catch {
            setResults([]);
          }
        }
      } catch { setResults([]); }
      setSearching(false);
    }, 200);
    return () => clearTimeout(timer.current);
  }, [query, tab]);

  const handleAdd = (food) => {
    onAdd({ name:food.name, kcal:Number(food.kcal)||0, p:Number(food.p)||0,
            c:Number(food.c)||0, f:Number(food.f)||0, fiber:Number(food.fiber)||0,
            sugar:Number(food.sugar)||0, sodium:Number(food.sodium)||0,
            portion:food.portion||'100g', icon:food.icon||'🍽️', source:food.source||tab });
    setQuery(''); setResults([]);
  };

  const handleManual = () => {
    if (!manual.name.trim()) return;
    onAdd({ ...manual, kcal:Number(manual.kcal)||0, p:Number(manual.p)||0,
            c:Number(manual.c)||0, f:Number(manual.f)||0, fiber:Number(manual.fiber)||0,
            icon:'✏️', source:'manual' });
    setManual({ name:'',kcal:'',p:'',c:'',f:'',fiber:'',sugar:'',sodium:'',portion:'100g' });
    setShowManual(false);
  };

  return (
    <div className="p-3 flex flex-col gap-2"
      style={{ background:`${mealColor}06`, borderTop:`1px solid ${mealColor}33`, borderBottom:`1px solid ${mealColor}33` }}>

      {/* Tabs: local DB / manual */}
      <div className="flex gap-1">
        {[
          { id:'local',  icon:faDatabase, label:'BD Colombia' },
          { id:'manual', icon:faPen,      label:'Manual' },
        ].map(t => (
          <button key={t.id}
            onClick={() => { setTab(t.id); setShowManual(t.id==='manual'); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest border transition-all"
            style={(tab===t.id && t.id!=='manual') || (showManual && t.id==='manual')
              ? { background:mealColor, color:'#fff', borderColor:mealColor }
              : { background:'transparent', color:mealColor, borderColor:`${mealColor}44` }}>
            <FontAwesomeIcon icon={t.icon} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Buscador */}
      {!showManual && (
        <>
          <div className="relative">
            <FontAwesomeIcon icon={searching ? faSpinner : faSearch} spin={searching}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs"
              style={{ color:searching ? mealColor : '#9ca3af' }} />
            <input ref={inputRef} type="text"
              placeholder={tab==='local' ? 'Buscar en BD colombiana...' : 'Buscar en internet...'}
              className="w-full h-10 pl-9 pr-3 text-sm font-bold outline-none transition-colors"
              style={{ background:'rgba(255,255,255,0.8)', border:`1px solid ${mealColor}66`,
                color:'#1a0a0a' }}
              value={query}
              onChange={e => setQuery(e.target.value)} />
          </div>

          {/* Resultados */}
          {results.length > 0 && query.trim() && (
            <div className="flex flex-col max-h-[240px] overflow-y-auto"
              style={{ border:`1px solid ${mealColor}44`, background:'rgba(255,255,255,0.95)' }}>
              <div className="px-3 py-1 flex justify-between"
                style={{ background:`${mealColor}15`, borderBottom:`1px solid ${mealColor}33` }}>
                <span className="text-[8px] font-black uppercase tracking-widest text-stone-500">
                  {tab==='local' ? '🇨🇴 BD Colombia' : '🌐 FatSecret / OpenFoodFacts'}
                </span>
                <span className="text-[8px] text-stone-400">{results.length} resultados</span>
              </div>
              {results.map((r, i) => (
                <button key={i}
                  className="flex items-center gap-3 p-2.5 text-left group transition-colors"
                  style={{ borderBottom:`1px solid rgba(0,0,0,0.05)` }}
                  onMouseEnter={e => e.currentTarget.style.background=`${mealColor}10`}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  onClick={() => handleAdd(r)}>
                  <span className="text-lg w-7 text-center shrink-0">{r.icon||'🍽️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-stone-800 truncate">{r.name}</p>
                    <div className="flex gap-2 mt-0.5 text-[9px]">
                      <span className="font-black" style={{color:mealColor}}>{r.kcal} kcal</span>
                      <span className="text-stone-500">P:{r.p}g · C:{r.c}g · F:{r.f}g</span>
                      {r.portion && <span className="text-stone-400">{r.portion}</span>}
                    </div>
                  </div>
                  <div className="w-7 h-7 flex items-center justify-center font-black text-white text-xs shrink-0"
                    style={{ background:mealColor }}>
                    <FontAwesomeIcon icon={faPlus} />
                  </div>
                </button>
              ))}
            </div>
          )}

          {query.trim() && !searching && results.length === 0 && (
            <div className="text-center py-3 text-[10px] text-stone-400 font-bold">
              No encontrado — prueba <button className="font-black" style={{color:mealColor}}
                onClick={()=>{setTab('scrape');setShowManual(false)}}>Internet</button> o{' '}
              <button className="font-black" style={{color:mealColor}}
                onClick={()=>{setShowManual(true);setTab('manual')}}>entrada Manual</button>
            </div>
          )}
        </>
      )}

      {/* Entrada manual */}
      {showManual && (
        <div className="flex flex-col gap-3 p-3"
          style={{ border:`2px solid ${U02.yellow}`, background:'rgba(255,183,0,0.04)' }}>
          <input type="text" placeholder="Nombre del alimento *"
            className="w-full h-9 px-3 text-sm font-bold outline-none"
            style={{ background:'rgba(255,255,255,0.9)', border:`1px solid rgba(0,0,0,0.2)`, color:'#1a0a0a' }}
            value={manual.name}
            onChange={e => setManual(p=>({...p,name:e.target.value}))} />
          <div className="grid grid-cols-4 gap-2">
            {[{k:'kcal',l:'Kcal',c:U02.red},{k:'p',l:'Prot(g)',c:'#16a34a'},{k:'c',l:'Carbs(g)',c:'#d97706'},{k:'f',l:'Grasa(g)',c:'#2563eb'}].map(f => (
              <div key={f.k} className="flex flex-col gap-1">
                <label className="text-[8px] font-black uppercase tracking-wider" style={{color:f.c}}>{f.l}</label>
                <input type="number" min="0" step="0.1" placeholder="0"
                  className="h-8 text-center text-sm font-bold outline-none"
                  style={{ background:'rgba(255,255,255,0.9)', border:`1px solid ${f.c}44`, color:'#1a0a0a' }}
                  value={manual[f.k]}
                  onChange={e => setManual(p=>({...p,[f.k]:e.target.value}))} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[{k:'fiber',l:'Fibra(g)',c:'#059669'},{k:'sugar',l:'Azúcar(g)',c:'#ec4899'},{k:'portion',l:'Porción',c:'#7c3aed',t:true}].map(f => (
              <div key={f.k} className="flex flex-col gap-1">
                <label className="text-[8px] font-black uppercase tracking-wider" style={{color:f.c}}>{f.l}</label>
                <input type={f.t?'text':'number'} min="0" step="0.1" placeholder={f.t?'100g':'0'}
                  className="h-8 text-center text-sm font-bold outline-none px-2"
                  style={{ background:'rgba(255,255,255,0.9)', border:`1px solid ${f.c}44`, color:'#1a0a0a' }}
                  value={manual[f.k]}
                  onChange={e => setManual(p=>({...p,[f.k]:e.target.value}))} />
              </div>
            ))}
          </div>
          <button onClick={handleManual} disabled={!manual.name.trim()}
            className="h-9 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors disabled:opacity-30"
            style={{ background:U02.yellow, color:'#000', border:`2px solid #d97706` }}>
            <FontAwesomeIcon icon={faPlus} /> Agregar Alimento
          </button>
        </div>
      )}
    </div>
  );
}

/* ── HISTORY PANEL ── */
function HistoryPanel({ history, loading, today, colors }) {
  if (loading) return (
    <div className="p-6 text-center" style={{ border:`1px solid ${colors.yellow}`, background:'rgba(255,183,0,0.05)' }}>
      <FontAwesomeIcon icon={faSpinner} spin style={{color:colors.yellow}} className="text-xl mb-2" />
      <p className="text-[10px] font-black uppercase tracking-widest" style={{color:colors.yellow}}>Cargando...</p>
    </div>
  );

  const past = history.filter(h => (h.data?.date||h.date) !== today);
  if (!past.length) return (
    <div className="p-4 text-center" style={{ border:`1px solid ${colors.yellow}44` }}>
      <p className="text-[10px] text-stone-400 font-bold uppercase">Sin registros anteriores</p>
    </div>
  );

  return (
    <div style={{ border:`1px solid ${colors.yellow}`, background:colors.cream }}>
      <div className="px-4 py-2 flex items-center gap-2"
        style={{ background:`rgba(255,183,0,0.12)`, borderBottom:`1px solid ${colors.yellow}44` }}>
        <FontAwesomeIcon icon={faClockRotateLeft} style={{color:colors.yellow}} className="text-xs" />
        <span className="text-[10px] font-black uppercase tracking-widest" style={{color:colors.yellow}}>
          Últimos {past.length} días
        </span>
      </div>
      {/* Header tabla historial */}
      <div className="grid text-[9px] font-black uppercase tracking-widest px-4 py-1.5"
        style={{ gridTemplateColumns:'100px 1fr 60px 50px 50px 50px',
          background:`rgba(211,0,0,0.08)`, borderBottom:`1px solid rgba(0,0,0,0.1)` }}>
        <span>Fecha</span>
        <span>Alimentos</span>
        <span className="text-center">Kcal</span>
        <span className="text-center">Prot</span>
        <span className="text-center">Carbs</span>
        <span className="text-center">Grasa</span>
      </div>
      <div className="max-h-[200px] overflow-y-auto">
        {past.map((log, i) => {
          const n = (log.data||{}).nutrition || log.nutrition_data || {};
          const all = [...(n.breakfast||[]),...(n.lunch||[]),...(n.dinner||[])];
          const kcal = Math.round(all.reduce((a,x)=>a+(Number(x.kcal)||0),0));
          const p    = Math.round(all.reduce((a,x)=>a+(Number(x.p)||0),0));
          const c    = Math.round(all.reduce((a,x)=>a+(Number(x.c)||0),0));
          const f    = Math.round(all.reduce((a,x)=>a+(Number(x.f)||0),0));
          const date = log.data?.date || log.date || '—';
          const names = all.map(x=>x.name).slice(0,3).join(', ');
          return (
            <div key={i} className="grid items-center px-4 py-2 text-xs"
              style={{ gridTemplateColumns:'100px 1fr 60px 50px 50px 50px',
                borderBottom:`1px solid rgba(0,0,0,0.05)`,
                background: i%2===0 ? 'rgba(255,255,255,0.6)' : colors.cream }}>
              <span className="font-bold text-stone-700">{date}</span>
              <span className="text-stone-500 truncate pr-2 text-[10px]">{names||'—'}</span>
              <span className="text-center font-black" style={{color:colors.red}}>{kcal}</span>
              <span className="text-center text-stone-500">{p}g</span>
              <span className="text-center text-stone-500">{c}g</span>
              <span className="text-center text-stone-500">{f}g</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
