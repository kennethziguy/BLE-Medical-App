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
        d="M1365 4032c-120-42-205-117-258-230l-32-67V1384l37-75c46-93 112-158 206-202l67-32h2351l75 37c93 46 158 112 202 206l32 67v2350l-32 67c-44 94-109 160-202 206l-75 37-1160 2c-1081 2-1164 1-1211-15zm2260-1472V1495H1495l-3 1055c-1 580 0 1061 3 1068 3 10 222 12 1067 10l1063-3V2560z"
        transform="matrix(.1 0 0 -.1 0 512)"
      />
    </Svg>
  )
}

export default SvgComponent
