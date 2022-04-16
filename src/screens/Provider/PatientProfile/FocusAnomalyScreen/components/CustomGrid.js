import { View, Text } from 'react-native'
import React from 'react'
import {G,Line} from 'react-native-svg'
import { scale } from 'react-native-size-matters'

export default function CustomGrid (props){
  const { x, y, data, ticks,belowChart,path,line } = props
    function getIndexGrid(index){
        if(index % 66 === 0){
          return 'EXTRA 1 SECOND'
        }else if(index % 13 === 0 || index === 0){

          return 'EXTRA 100 MS'
        }else{
          return 'NONE'
        }
    }
    
        return(
          <G >
            
            {// Horizontal grid
            ticks.map((v,index) =>{
              return index % 5 === 0?<Line key={index} x1={'0%'} y2={y(v)} x2={'200%'} y1={y(v)} stroke={'#BF665E'} strokeOpacity={1} strokeWidth={scale(2)}/>:
                                 <Line key={index} x1={'0%'} y2={y(v)} x2={'200%'} y1={y(v)} stroke={'#BF665E'} strokeOpacity={0.6} strokeWidth={scale(1)}/>

            }
            )}
            {// Vertical grid
          data.map((v, index) => {
            return index % 65 === 0?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'#BF665E'} strokeOpacity={1} strokeWidth={scale(2)} />:
                   index%13 === 0?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'#BF665E'} strokeOpacity={0.6} strokeWidth={scale(1)} />:<></>

            })}
        </G>
        )
  
}