import * as React from "react"
import { scale } from "react-native-size-matters"
import Svg, { Path } from "react-native-svg"

function SvgComponent(props) {
  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={scale(512)}
      height={scale(512)}
      viewBox="0 0 13.68 13.68"
      {...props}
    >
      <Path
        d="M13.268 1.662a.739.739 0 00-.775.06L7.706 5.197V2.329a.748.748 0 00-1.187-.607L.306 6.233a.753.753 0 000 1.209l6.213 4.512a.745.745 0 00.439.145.752.752 0 00.748-.748V8.478l4.787 3.477a.747.747 0 00.439.145.751.751 0 00.748-.748V2.329a.748.748 0 00-.412-.667z"
        fill={props.fill}
        data-original="#030104"
        xmlns="http://www.w3.org/2000/svg"
      />
    </Svg>
  )
}

export default SvgComponent
