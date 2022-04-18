import * as React from "react"
import Svg, { Path } from "react-native-svg"

function SvgComponent(props) {
  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width="512.000000pt"
      height="512.000000pt"
      viewBox="0 0 512.000000 512.000000"
      {...props}
    >
      <Path
        d="M215 5021c-22-10-54-34-72-52-65-68-63-52-63-659v-550h480v800h800v480H808c-517 0-556-2-593-19zM3760 4800v-240h800v-800h480v550c0 607 2 591-63 659-69 73-48 71-664 71h-553v-240z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
      <Path
        d="M880 3680v-560h1120v1120H880v-560zm800 0v-240h-480v480h480v-240z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
      <Path
        d="M2320 3520v-720H880v-480h873c828 0 874 1 912 19 22 10 54 34 72 52 66 70 63 19 63 979v870h-480v-720zM3120 3680v-560h1120v1120H3120v-560zm800 0v-240h-480v480h480v-240zM3120 2560v-240h480v480h-480v-240z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
      <Path
        d="M3760 2080v-720H2320V880h873c828 0 874 1 912 19 22 10 54 34 72 52 66 70 63 19 63 979v870h-480v-720zM880 1440V880h1120v1120H880v-560zm800 0v-240h-480v480h480v-240z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
      <Path
        d="M2320 1760v-240h480v480h-480v-240zM3120 1760v-240h480v480h-480v-240zM80 808c0-617-2-596 71-665 68-65 52-63 659-63h550v480H560v800H80V808zM4560 960V560h-800V80h550c607 0 591-2 659 63 73 69 71 48 71 665v552h-480V960z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
    </Svg>
  )
}

export default SvgComponent
