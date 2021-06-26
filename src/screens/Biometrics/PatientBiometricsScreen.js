import React,{useEffect,useState} from 'react'
import { View, Text,FlatList,Animated } from 'react-native'
import { get_user_biometrics,list_user_biometrics_parts } from '../../apis/centrePatient/CentrePatient'
import CentreAI from '../../components/CentreAI'
import {connect} from 'react-redux';
import { update_auth_state } from '../../redux/actions/AuthActions/authActions';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import {ListItem} from 'react-native-elements'
import moment from 'moment';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient)
const FacebookContent = ({ isReversed, shimmerColors, hasData, hasBorder, randomWidth }) => {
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
        {/* <ShimmerPlaceholder
          width={40} height={40}
          style={{ marginRight: 5,borderRadius:20 }}
          ref={avatarRef}
          isReversed={isReversed}
          shimmerColors={shimmerColors}
          shimmerStyle={[hasBorder && { borderRadius: 40 }]}
          stopAutoRun
          visible={avatarVisible}
        />
          */}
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
        <FacebookContent/>
      )
    })}
   </>
 )
}

function PatientBiometricsScreen(props) {
    const [data,setData] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    useEffect(()=>{
     
        get_user_biometrics(props.token).then((result)=>{
            console.log("PatientBiometricsScreen: result",result)
            setData(result.sort((a, b) => b.start_time - a.start_time))
        })
        setTimeout(()=>{
            if(data.length === 0){
              setLoadingData(false)
            }
          },3000)
    },[props.navigation])

    function renderElement({item,i}){
        return(
                 <ListItem  key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9",borderRadius:scale(10)}}
                 onPress={()=>{
                   
                     
                    list_user_biometrics_parts(props.token,item.sequence_id,).then((bio_parts)=>{
                        console.log("bio_parts",bio_parts)
                        // update_patient_biometric_parts(Object.values(bio_parts))
                        props.navigation.navigate("PatientHistoryScreen",{bioparts: bio_parts,token:props.token})
                    })
 
                 }}> 
                     <ListItem.Content >
                     <ListItem.Title style={{fontSize:scale(20)}}>{moment(item.start_time).format('dddd Do YYYY')}</ListItem.Title>
                     <ListItem.Subtitle style={{fontSize:scale(16)}}>{moment(item.start_time).format('MMMM Do YYYY, h:mm:ss a')}</ListItem.Subtitle>
                     </ListItem.Content>
                 </ListItem>
        )
     }

     function NoBiometricsComponent(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
                           <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>There is no medical data recorded</Text>

             
          </View>
        )
      }

    return (
        <View style={{flex:1,backgroundColor:"black"}}>
            <SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
              <Text style={{fontSize:scale(24),color:"white",alignSelf:"center"}}>Recorded data</Text>
              <FlatList
                          data={data}
                          renderItem={renderElement}
                          showsVerticalScrollIndicator={false}
                          showsHorizontalScrollIndicator={false}
                          ListEmptyComponent={loadingData === true?<ShowShimmers/>:<NoBiometricsComponent/>}
                      />
            </SafeAreaView>
        </View>
    )
}
const mapStateToProps =(state)=>({
    token:state.authRespObject.token
})
export default connect (mapStateToProps,{update_auth_state})(PatientBiometricsScreen)
