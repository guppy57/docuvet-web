import { cn } from "@/lib/utils"
import React, {
  forwardRef, useEffect, useImperativeHandle,
  useState,
} from 'react'

const mentionList = forwardRef((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectItem = index => {
    const item = props.items[index]

    if (item) {
      props.command({ id: item })
    }
  }

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  useEffect(() => setSelectedIndex(0), [props.items])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }

      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }

      if (event.key === 'Enter') {
        enterHandler()
        return true
      }

      return false
    },
  }))

  return (
    <div className="bg-white border rounded-lg drop-shadow-lg flex flex-col overflow-auto relative">
      {props.items.length
        ? props.items.map((item, index) => (
          <button
            className={cn("items-center bg-transparent flex text-left w-[100%]", index === selectedIndex ? 'bg-seafoam-100 hover:bg-seafoam-100' : '')}
            key={index}
            onClick={() => selectItem(index)}
          >
            <p className="px-2 py-1">{item}</p>
          </button>
        ))
        : <div className="bg-transparent px-6 py-1 w-[50px]">No result</div>
      }
    </div>
  )
});

export default mentionList;
