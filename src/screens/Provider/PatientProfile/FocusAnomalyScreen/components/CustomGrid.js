import { View, Text } from 'react-native'
import React from 'react'
import {G,Line} from 'react-native-svg'
import { scale } from 'react-native-size-matters'

export default function CustomGrid ({ x, y, data, ticks }){
    function getIndexGrid(index){
        if(index % 160 === 0){
          return 'EXTRA 1 SECOND'
        }else if(index % 32 === 0 && index % 160 !== 0){

          return 'EXTRA 100 MS'
        }else{
          return 'NONE'
        }
    }
    
        return(
          <G>
            
            {// Horizontal grid
            ticks.map((v,tick) =>{
              return tick % 5 === 0?<Line key={tick} x1={'0%'} x2={'100%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.3} strokeWidth={scale(3)}/>:
              <Line key={tick} x1={'0%'} x2={'100%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(1)}/>

            }
            )}
            {// Vertical grid
          data.map((v, index) => {
            return getIndexGrid(index) === 'EXTRA 1 SECOND'?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.3} strokeWidth={scale(3)} />:
            getIndexGrid(index) === 'EXTRA 100 MS'?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(1)} />:<></>

            })}
        </G>
        )
  
}