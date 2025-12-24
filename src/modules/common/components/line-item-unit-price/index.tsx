import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"

type LineItemUnitPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  style?: "default" | "tight"
  currencyCode: string
}

const LineItemUnitPrice = ({
  item,
  style = "default",
  currencyCode,
}: LineItemUnitPriceProps) => {
  const { total, original_total, quantity } = item

  // Ensure valid numeric values
  const qty = quantity && quantity > 0 ? quantity : 1
  const currentTotal =
    typeof total === "number"
      ? total
      : typeof original_total === "number"
      ? original_total
      : 0

  const originalTotal =
    typeof original_total === "number" ? original_total : undefined

  const unitCurrent = currentTotal / qty
  const unitOriginal = originalTotal != null ? originalTotal / qty : undefined

  const hasReducedPrice =
    unitOriginal != null && unitOriginal > 0 && unitCurrent < unitOriginal

  const percentageDiff =
    hasReducedPrice && unitOriginal
      ? Math.round(((unitOriginal - unitCurrent) / unitOriginal) * 100)
      : 0

  return (
    <div className="flex flex-col text-ui-fg-muted justify-center h-full">
      {hasReducedPrice && unitOriginal != null && (
        <>
          <p>
            {style === "default" && (
              <span className="text-ui-fg-muted">Original: </span>
            )}
            <span
              className="line-through"
              data-testid="product-unit-original-price"
            >
              {convertToLocale({
                amount: Math.round(unitOriginal),
                currency_code: currencyCode,
              })}
            </span>
          </p>

          {style === "default" && (
            <span className="text-ui-fg-interactive">-{percentageDiff}%</span>
          )}
        </>
      )}

      <span
        className={clx("text-base-regular", {
          "text-ui-fg-interactive": hasReducedPrice,
        })}
        data-testid="product-unit-price"
      >
        {convertToLocale({
          amount: Math.round(unitCurrent),
          currency_code: currencyCode,
        })}
      </span>
    </div>
  )
}

export default LineItemUnitPrice
