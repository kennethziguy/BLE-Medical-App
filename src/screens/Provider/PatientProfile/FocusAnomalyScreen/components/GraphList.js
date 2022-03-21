import { View, Text,FlatList } from 'react-native'
import React from 'react'
import GraphItem from './GraphItem'

export default function GraphList({data}) {
  return (
  <FlatList
        data={data}
        renderItem={({item,index})=>{
          const {signal} = item
            return signal.length > 0 ? <GraphItem data={item} index={index} dataLength={data.length}/>:<></>
        }}
       horizontal={true}
       style={{flex:1}}
      />
  )
}