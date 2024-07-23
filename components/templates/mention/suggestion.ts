import { ReactRenderer } from '@tiptap/react'
import tippy from 'tippy.js'
import mentionList from './MentionList.jsx'

const getSuggestion = () => {
  const suggestion = {
    items: ({ query }: { query: any}) => {
      return [
        "Abdomen",
        "Assessment",
        "Client Communications",
        "Client Consent",
        "Client Instructions",
        "Coat/Skin",
        "Diagnosis",
        "Diet/Nutrition",
        "Differential Diagnosis",
        "Ears",
        "Eyes",
        "Fear Anxiety Stress Score",
        "Gastrointestinal",
        "Habitat/Husbandry",
        "Heart",
        "History",
        "Hoof Condition",
        "Hydration Status",
        "Lungs",
        "Lymph Nodes",
        "Medications Dispensed",
        "Mentation",
        "Moving Exam",
        "Musculoskeletal",
        "Neurological",
        "Nose",
        "Oral",
        "Pain Score",
        "Palpation findings",
        "Physical Exam",
        "Plan",
        "Presenting Complaint",
        "Radiograph findings",
        "Signalment",
        "Subjective",
        "Summary",
        "Tests",
        "Throat",
        "Treatments Performed",
        "Ultrasound findings",
        "Urogenital/Reproductive",
        "Weight",
      ]
        .filter((item) => item.toLowerCase().startsWith(query.toLowerCase()))
        .slice(0, 15);
    },

    render: () => {
      let component: any;
      let popup: any;

      return {
        onStart: (props: any) => {
          component = new ReactRenderer(mentionList, {
            props,
            editor: props.editor,
          })

          if (!props.clientRect) {
            return
          }

          popup = tippy('body', {
            getReferenceClientRect: props.clientRect,
            appendTo: () => document.body,
            content: component.element,
            showOnCreate: true,
            interactive: true,
            trigger: 'manual',
            placement: 'bottom-start',
          })
        },

        onUpdate(props: any) {
          component.updateProps(props)

          if (!props.clientRect) {
            return
          }

          popup[0].setProps({
            getReferenceClientRect: props.clientRect,
          })
        },

        onKeyDown(props: any) {
          if (props.event.key === 'Escape') {
            popup[0].hide()

            return true
          }

          return component.ref?.onKeyDown(props)
        },

        onExit() {
          popup[0].destroy()
          component.destroy()
        },
      }
    },
  }

  return suggestion;
}

export default getSuggestion;
