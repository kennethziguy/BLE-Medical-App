import React,{useEffect,useState} from 'react'
import { View, Text ,FlatList,Animated,TouchableOpacity,SafeAreaView} from 'react-native'
import CentreAI from '../../components/CentreAI'
import { ListItem, Avatar,Card,Button } from 'react-native-elements'
import {EventEmitter} from 'events'

import {connect} from 'react-redux'
import { update_auth_state } from '../../redux/actions/AuthActions/authActions'
import {list_service_request,download_patient_img_from_request, reject_patient_service_request, accept_patient_service_request} from '../../apis/centreProvider/CentreProvider'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import { AreaOfService } from '../../model/Utils/AreaOfService'
import { scale } from 'react-native-size-matters'
import CentreAIBack from '../../components/CentreAIBack'
import { acceptPatientRequestEvent,ACCEPT_REQUEST_EVENT } from '../../model/Utils/ProviderEvents'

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
    const facebookAnimated = Animated.stagger(400, [avatarRef.current.getAnimated(), Animated.parallel([
      firstLineRef.current.getAnimated(),
      secondLineRef.current.getAnimated(),
      thirdLineRef.current.getAnimated()
    ])])
    Animated.loop(facebookAnimated).start();
  }, [])
  

  return (
    <View style={{margin:10}}>
      <View style={{ flexDirection: "row" }}>
        <ShimmerPlaceholder
          width={scale(40)} height={scale(40)}
          style={{ marginRight: scale(5),borderRadius:scale(20) }}
          ref={avatarRef}
          isReversed={isReversed}
          shimmerColors={shimmerColors}
          shimmerStyle={[hasBorder && { borderRadius: scale(40) }]}
          stopAutoRun
          visible={avatarVisible}
        />
         
        <View style={{ justifyContent: "space-between" }}>
          <ShimmerPlaceholder
            width={scale(300)}
            style={{marginBottom:scale(5)}}
            ref={firstLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          /> 
          <ShimmerPlaceholder
            width={scale(300)}
            ref={secondLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
            style={{marginBottom:scale(5)}}
          />
          <ShimmerPlaceholder
            width={scale(300)}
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
function NoAssociatedPatientComponent(){
  return(
    <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",marginTop:"30%"}}>
        <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No service request available</Text>
        
    </View>
  )
}

 function ProviderServiceRequestScreen(props) {
     const [patientRequests,setPatientsRequests] = useState([])
     const [loadingData,setLoadingData] = useState(true)
     const [reloadData,setReloadData] = useState(false)
     const [acceptationEvent,setAcceptationEvent] = useState(acceptPatientRequestEvent)

    
    useEffect(()=>{
        list_service_request(props.token).then((requests)=>{
            const promises = []
            requests.forEach((value)=>{
               const newImage =  download_patient_img_from_request(value.servreq_id,props.token);
               promises.push(newImage)
            })
            Promise.all(promises).then((results)=>{
                requests.forEach((request,index)=>{
                    request.profile_image =  results[index]
                })

                setPatientsRequests(requests)
            })
            
        }).catch((err)=>{
            console.log("err",err) 
        })
       
        setTimeout(()=>{
            if(patientRequests.length === 0){
              setLoadingData(false)
            }
          },3000)
       
    },[props.navigation,reloadData])
    // <ListItem.Title style={{alignSelf:"center",margin:5}}>{dataItem.item.profile.first_name} {dataItem.item.profile.last_name}</ListItem.Title>
    // <ListItem.Subtitle style={{alignSelf:"center",margin:5}}>{dataItem.item.profile.zip_code},{AreaOfService[dataItem.item.profile.country]}</ListItem.Subtitle>
    
    function renderItem(dataItem) {
            
        return(
           <Card style={{}}>
               <View style={{flexDirection:"row",marginBottom:scale(20)}}>
            
                        <Card.Image 
                        resizeMode="contain"
                        source={dataItem.item.profile_image.length === 0? require("../../assets/icons/dummy_profile_pic.png"):{uri: `data:image/png;base64,${dataItem.item.profile_image}`}} 
                            style={{width:scale(120),borderRadius:scale(20)}}
                        />
                    <Card bottomDivider containerStyle={{margin:scale(2),flex:scale(3),borderRadius:scale(10)}}>
            
                        <Card.Title style={{}}>{dataItem.item.profile.first_name} {dataItem.item.profile.last_name}</Card.Title>
                        <Card.FeaturedSubtitle style={{color:"black"}}>Age: {dataItem.item.profile.age} </Card.FeaturedSubtitle>
                        <Card.FeaturedSubtitle style={{color:"black"}}>Weight: {dataItem.item.profile.weight.length === 0? "N/A":dataItem.item.profile.weight} </Card.FeaturedSubtitle>
                        <Card.FeaturedSubtitle style={{color:"black"}}>Location: {dataItem.item.profile.zip_code},{AreaOfService[dataItem.item.profile.country]} </Card.FeaturedSubtitle>
                    </Card> 
                    
               </View>
        <View style={{flexDirection:"row",alignContent:"center",alignItems:"center",justifyContent:"center",width:"100%"}}>
                    <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#E5E1E6",width:scale(120), height:scale(32),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginRight:scale(10)}}
                                    onPress={()=>{
                                        const {index} = dataItem;
                                        reject_patient_service_request(props.token,dataItem.item.servreq_id).then((response)=>{
                                            if(response === true){
                                                const newRequest = [...patientRequests];
                                                newRequest.splice(index,1)
                                                setPatientsRequests(newRequest)
                                                setLoadingData(true)
                                                setReloadData(!reloadData)
                                            }
                                        })
                                    }}
                                    title="Reject"
                                    titleStyle={{color:"black"}}
                                    />
                    <Button 
                            TouchableComponent={TouchableOpacity}
                            buttonStyle={{backgroundColor:"#8DC9AA",width:scale(120),height:scale(32),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginLeft:scale(10)}}
                                    onPress={()=>{
                                        const {index} = dataItem;
                                        accept_patient_service_request(props.token,dataItem.item.servreq_id).then((response)=>{
                                            if(response === true){
                                                const newRequest = [...patientRequests];
                                                newRequest.splice(index,1)
                                                setPatientsRequests(newRequest)
                                                setLoadingData(true)
                                                setReloadData(!reloadData)
                                                acceptationEvent.emit(ACCEPT_REQUEST_EVENT,{hasAccepted:true})

                                            }
                                        })

                                    }}
                                    title="Accept"
                                    titleStyle={{color:"black"}}
                                    />
                </View>
           </Card>
            
       
        )
       }

       function keyExtractor(item, index){
        return index.toString()
    }
   
    // console.log("patientRequests",patientRequests)
    return (
        <View style={{backgroundColor:"black",flex:1}}>
            <SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>

            <Text style={{textAlign:"center",fontSize:scale(24),color:"white"}}>Service Request</Text>
            <FlatList
                keyExtractor={(item,index)=>keyExtractor(item,index)}
                data={patientRequests}
                renderItem={(item)=>renderItem(item)}
                style={{flex:1,margin:scale(10)}}
                ListEmptyComponent={loadingData === true? <ShowShimmers/>:<NoAssociatedPatientComponent/>}
                />
            </SafeAreaView>
        </View>
    )
}

const mapStateToProps = (state)=>({
    token: state.authRespObject.token,
})
export default connect(mapStateToProps,{update_auth_state})(ProviderServiceRequestScreen)