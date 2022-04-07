import { View, Text,FlatList } from 'react-native'
import React, { useRef } from 'react'
import GraphItem from './GraphItem'

export default function GraphList({data,hasHeight}) {
  const FlatListRef = useRef()
  return (
  <FlatList
      ref={FlatListRef}
        data={data}
        renderItem={({item,index})=>{
          const {signal} = item
            return signal.length > 0 ? <GraphItem hasHeight={true} data={item} index={index} dataLength={data.length} FlatListRef={FlatListRef}/>:<></>
        }}
       horizontal={true}
       style={{flex:1}}
       initialScrollIndex={0}
       onScrollToIndexFailed={({index,averageItemLength})=>{
        setTimeout(()=>{
          if(FlatListRef.current)FlatListRef.current.scrollToIndex({
            index:index,
            animated:true,
          })
        },200)
       }}
      />
  )
}