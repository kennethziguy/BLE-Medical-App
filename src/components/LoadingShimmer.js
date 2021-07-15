import React from 'react'
import { View, Text,Animated,FlatList } from 'react-native'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import { scale } from 'react-native-size-matters';

export default function LoadingShimmer() {
   

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const Shimmer = ({ isReversed, shimmerColors, hasData, hasBorder, randomWidth }) => {
  // Handle visible
  const [visible, setVisible] = React.useState(false)
  const [avatarVisible, setAvatarVisible] = React.useState(false)
  React.useEffect(() => {
    setTimeout(() => {
      hasData && setVisible(true)
    }, 2000)
  }, [])

  // Handle animation
  const avatarRef = React.createRef()
  const firstLineRef = React.createRef()
  const secondLineRef = React.createRef()
  const thirdLineRef = React.createRef()

  React.useEffect(() => {
    const facebookAnimated = Animated.stagger(400, [ Animated.parallel([
      firstLineRef.current.getAnimated(),
      secondLineRef.current.getAnimated(),
      thirdLineRef.current.getAnimated()
    ])])
    Animated.loop(facebookAnimated).start();
  }, [])

  return (
    <View style={{margin:scale(10)}}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ justifyContent: "space-between" }}>
          <ShimmerPlaceholder
            width={scale(500)}
            style={{marginBottom:scale(5)}}
            ref={firstLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          /> 
          <ShimmerPlaceholder
            width={scale(500)}
            ref={secondLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
            style={{marginBottom:scale(5)}}
          />
          <ShimmerPlaceholder
            width={scale(500)}
            ref={thirdLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          />
        </View>
      </View>
    </View>
  )
}

function ShowShimmers(){
    const component = [];
   
    for(let i = 0; i < 10; i++){
      component.push(i)
    }
   
    return(
      <>
       {component.map((value,index)=>{
         return(
           <Shimmer/>
         )
       })}
      </>
    )
   }
        return(
            
            <FlatList
            data={[]}
            ListEmptyComponent={<ShowShimmers/>}
            showsVerticalScrollIndicator={false}
            style={{flex:1}}
        />
        )
    
   
   
    
}