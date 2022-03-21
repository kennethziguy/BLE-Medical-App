import { View, Text,FlatList } from 'react-native'
import React, { useRef } from 'react'
import GraphItem from './GraphItem'

export default function GraphList({data}) {
  const FlatListRef = useRef()
  return (
  <FlatList
      ref={FlatListRef}
        data={data}
        renderItem={({item,index})=>{
          const {signal} = item
            return signal.length > 0 ? <GraphItem data={item} index={index} dataLength={data.length} FlatListRef={FlatListRef}/>:<></>
        }}
       horizontal={true}
       style={{flex:1}}
      />
  )
}