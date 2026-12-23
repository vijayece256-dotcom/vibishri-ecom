import { shopCatalog } from './shopCatalog.js'

export const COMBO_PACK_SIZE = 50
export const COMBO_PACK_COUNT = 3
export const REGULAR_ORDER_MINIMUM = 250

const comboOptions = shopCatalog.filter(product => product.available && product.prices[COMBO_PACK_SIZE])
export const comboTypes = [
  {
    id: 'podi', name: 'Podi Combo',
    productIds: [19, 20, 21, 13, 15, 22, 14, 23, 24, 25],
    defaults: [19, 20, 21],
  },
  {
    id: 'masala', name: 'Masala Combo',
    productIds: [4, 5, 6, 8, 9, 17, 18],
    defaults: [4, 5, 6],
  },
  {
    id: 'non-veg', name: 'Non-Veg Combo',
    productIds: [2, 3, 12, 4, 5, 6, 8, 9],
    defaults: [3, 4, 5],
    mainProducts: [3, 2, 12],
  },
]

export function comboChoices(type, slot) {
  const ids = slot === 0 && type.mainProducts ? type.mainProducts : type.productIds
  return comboOptions.filter(product => ids.includes(product.id))
}

export function makeCombo(type, productIds) {
  if (productIds.length !== COMBO_PACK_COUNT || new Set(productIds).size !== COMBO_PACK_COUNT) return null
  if (type.mainProducts && !productIds.some(id => type.mainProducts.includes(id))) return null
  const choices = comboChoices(type)
  const products = [...productIds].sort((a, b) => a - b).map(id => choices.find(product => product.id === id))
  if (products.some(product => !product)) return null
  return {
    id: [type.id, ...products.map(product => product.id)].join(':'),
    name: type.name,
    combo: type.id,
    products,
    price: products.reduce((total, product) => total + product.prices[COMBO_PACK_SIZE], 0),
  }
}

export function readCombo(key) {
  const [typeId, ...ids] = key.split(':')
  const type = comboTypes.find(option => option.id === typeId)
  const combo = type && makeCombo(type, ids.map(Number))
  return combo?.id === key ? combo : null
}
