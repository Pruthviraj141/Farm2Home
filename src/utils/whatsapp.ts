export const generateWhatsAppLink = ({ farmerPhone, items, total, consumerName, consumerPhone, consumerAddress }: any) => {
  const phone = farmerPhone.replace(/[^0-9+]/g, '')
  const lines: string[] = []
  lines.push(`Hello, I would like to place an order:`)
  lines.push('')
  for (const it of items) {
    lines.push(`- ${it.name} x ${it.quantity} => ₹${it.amount}`)
  }
  lines.push('')
  lines.push(`Total: ₹${total}`)
  lines.push('')
  lines.push(`Buyer: ${consumerName}`)
  lines.push(`Phone: ${consumerPhone}`)
  lines.push(`Address: ${consumerAddress}`)
  lines.push('')
  lines.push('Please confirm availability and delivery options.')

  const text = encodeURIComponent(lines.join('\n'))
  const url = `https://wa.me/${phone}?text=${text}`
  return url
}
