"use client"

import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react"
import { Fragment, useEffect, useMemo, useState } from "react"
import ReactCountryFlag from "react-country-flag"

import { StateType } from "@lib/hooks/use-toggle-state"
import { useParams, usePathname } from "next/navigation"
import { updateRegion } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"

type CountryOption = {
  country?: string
  region: string
  label?: string
}

type CountrySelectProps = {
  toggleState: StateType
  regions: HttpTypes.StoreRegion[]
}

const CountrySelect = ({ toggleState, regions }: CountrySelectProps) => {
  const [current, setCurrent] = useState<CountryOption | undefined>(undefined)


  const params = useParams()
  const countryCode = (params?.countryCode as string | undefined) ?? undefined
  const pathname = usePathname()
  const currentPath = countryCode
    ? pathname.split(`/${countryCode}`)[1] || ""
    : pathname

  const { state, close } = toggleState

  const options: CountryOption[] | undefined = useMemo(() => {
    if (!regions?.length) return []

    return regions
      .map((r) =>
        r.countries?.map((c) => ({
          country: c.iso_2,
          region: r.id,
          label: c.display_name || c.iso_2?.toUpperCase(),
        }))
      )
      .flat()
      .filter(Boolean) as CountryOption[]
  }, [regions])

  useEffect(() => {
    if (!countryCode || !options?.length) return

    const option = options.find((o) => o.country === countryCode)
    if (option) {
      setCurrent(option)
    }
  }, [options, countryCode])

  const handleChange = (option: CountryOption) => {
    setCurrent(option)

    const nextCountry = option.country || countryCode
    if (!nextCountry) {
      return
    }

    updateRegion(nextCountry, currentPath || "")
    close()
  }

  if (!current) {
    return null // or small placeholder/loading
  }

  return (
    <div>
      <Listbox value={current} onChange={handleChange} as="span">
        <ListboxButton className="py-1 w-full">
          <div className="txt-compact-small flex items-start gap-x-2">
            <span>Shipping to:</span>
            {current && current.country && (
              <span className="txt-compact-small flex items-center gap-x-2">
                {/* @ts-ignore */}
                <ReactCountryFlag
                  svg
                  style={{
                    width: "16px",
                    height: "16px",
                  }}
                  countryCode={current.country.toUpperCase()}
                />
                {current.label}
              </span>
            )}
          </div>
        </ListboxButton>

        <div className="flex relative w-full min-w-[320px]">
          <Transition
            show={state}
            as={Fragment}
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <ListboxOptions
              className="absolute -bottom-[calc(100%-36px)] left-0 xsmall:left-auto xsmall:right-0 max-h-[400px] w-full bg-white overflow-y-auto border border-gray-200 shadow-lg rounded-rounded z-30"
              static
            >
              {options?.map((o, index) => (
                <ListboxOption
                  key={index}
                  value={o}
                  className="py-2 hover:bg-gray-200 px-3 cursor-pointer flex items-center gap-x-2"
                >
                  {/* @ts-ignore */}
                  <ReactCountryFlag
                    svg
                    style={{
                      width: "16px",
                      height: "16px",
                    }}
                    countryCode={(o.country || "").toUpperCase()}
                  />
                  {o.label}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </Transition>
        </div>
      </Listbox>
    </div>
  )
}

export default CountrySelect
