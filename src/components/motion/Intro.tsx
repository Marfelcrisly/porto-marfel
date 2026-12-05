import { createContext, useContext } from 'react'

/** True once the preloader has handed the stage to the hero. */
export const IntroContext = createContext(false)

export function useIntroDone() {
  return useContext(IntroContext)
}
