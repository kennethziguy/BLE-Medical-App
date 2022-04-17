import { View, Text } from 'react-native'
import React from 'react'
import {G,Line} from 'react-native-svg'
import { scale } from 'react-native-size-matters'

export default function CustomGrid (props){
  const { x, y, data, ticks,belowChart,path,line } = props
   
        return(
          <G >
            
            {// Horizontal grid
            ticks.map((v,index) =>{
              return index % 5 === 0?<Line key={index} x1={'0%'} y2={y(v)} x2={'200%'} y1={y(v)} stroke={'#D9D9D9'} strokeOpacity={1} strokeWidth={scale(2)}/>:
                                 <Line key={index} x1={'0%'} y2={y(v)} x2={'200%'} y1={y(v)} stroke={'#D9D9D9'} strokeOpacity={0.6} strokeWidth={scale(1)}/>

            }
            )}
            {// Vertical grid
          data.map((v, index) => {
            return index % 65 === 0?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'#D9D9D9'} strokeOpacity={1} strokeWidth={scale(2)} />:
                   index%13 === 0?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'#D9D9D9'} strokeOpacity={0.6} strokeWidth={scale(1)} />:<></>

            })}
        </G>
        )
  
}