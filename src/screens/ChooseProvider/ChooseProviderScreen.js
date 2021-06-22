import React,{useEffect,useState} from 'react'
import { View, FlatList,Text,TouchableOpacity,Animated } from 'react-native'
import { download_profile_img_from_aos, request_provider_service, search_for_providers_aos } from '../../apis/centrePatient/CentrePatient'
import CentreAI from '../../components/CentreAI'
import {connect} from 'react-redux'
import { update_auth_state } from '../../redux/actions/AuthActions/authActions'
import { ListItem, Avatar, colors } from 'react-native-elements'
import { AreaOfService } from '../../model/Utils/AreaOfService'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import {Icon} from "react-native-elements"
import { scale } from 'react-native-size-matters'
import { SafeAreaView } from 'react-native'
import CentreAIBack from '../../components/CentreAIBack'
import Reactotron from 'reactotron-react-native'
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
    <View style={{margin:scale(10)}}>
      <View style={{ flexDirection: "row" }}>
        <ShimmerPlaceholder
          width={scale(40)} height={scale(40)}
          style={{ marginRight:scale(5),borderRadius:scale(20) }}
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
    <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",marginTop:"40%"}}>
        <Text style={{color:"grey",fontSize:scale(18),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No doctor at that location</Text>
       
    </View>
  )
}
function ChooseProviderScreen(props) {
    const [providerList,setProviderList] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const [reloadData,setReloadData] = useState(false)
    const {countryId,zipCode} = props.route.params;


    
    
    
    useEffect(()=>{
        search_for_providers_aos(props.token,countryId,zipCode).then((providers)=>{
            const promises = []
            providers.forEach((value)=>{
               const newImage =  download_profile_img_from_aos(props.token,countryId,value.aos_id);
               promises.push(newImage)
            })
            Promise.all(promises).then((results)=>{
                providers.forEach((provider,index)=>{
                    provider.profile_image =  results[index]
                })
                setProviderList(providers)
            }).catch((err)=>{
                console.log("err images",err)
            })
            // console.log("result data",promises)
           
        }).catch((err)=>{
            console.log("No providers available",err)
        })

        setTimeout(()=>{
            if(providerList.length === 0){
              setLoadingData(false)
            }
          },3000)
    },[props.navigation,reloadData])


       function renderItem(dataItem) {
            
        return(
            <ListItem bottomDivider>
            <Avatar 
            rounded
            size="medium"
            source={dataItem.item.profile_image.length === 0? require("../../assets/icons/doctor.png"):{uri:`data:image/png;base64,${dataItem.item.profile_image}`}} />
            <ListItem.Content>
            <ListItem.Title>{dataItem.item.profile.first_name} {dataItem.item.profile.last_name}</ListItem.Title>
            <ListItem.Subtitle>{dataItem.item.profile.zip_code},{AreaOfService[dataItem.item.profile.country]}</ListItem.Subtitle>
            {dataItem.item.associated === true && dataItem.item.request_pending === false ?
             <TouchableOpacity style={{padding:15,borderRadius:10,backgroundColor:"#8DC9AA",position:"absolute",left:"75%"}}
             onPress={()=>{
                 const object = Object.assign({}, dataItem.item); 
                 Reactotron.logImportant('Selected Provider data: ' + JSON.stringify(object))
                 const pic = object.profile_image;

                 delete object["profile_image"]
                 props.navigation.navigate("PatientProfileScreen",{selectedProvider:object,selectedProviderImg: pic})
                 }}>
         <Text style={{color:"white"}}>Choose</Text>
         </TouchableOpacity>
            :dataItem.item.associated === false && dataItem.item.request_pending === false?
                <TouchableOpacity style={{padding:scale(15),borderRadius:scale(10),backgroundColor:"#BB2020",position:"absolute",left:"75%"}}
                onPress={()=>{
                    request_provider_service(props.token,countryId,dataItem.item.aos_id).then((requestResponse)=>{
                        setProviderList([])
                        setLoadingData(true)
                        setReloadData(!reloadData)
                    }).catch((err)=>{})
                }}>
                <Text style={{color:"white"}}>Request</Text>
            </TouchableOpacity>:
            <TouchableOpacity style={{padding:scale(15),borderRadius:scale(10),backgroundColor:"grey",position:"absolute",left:"75%"}}>
                <Text style={{color:"white"}}>Pending</Text>
            </TouchableOpacity>
            
            }
            </ListItem.Content>
        </ListItem>
        )
       }
       
    function keyExtractor(item, index){
        return index.toString()
    }
    return (
        <View style={{flex:1,backgroundColor:"black"}}>
            <SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
            <Text style={{fontSize:scale(24),color:"white",alignSelf:"center"}}>Choose a provider</Text>
            <FlatList
                keyExtractor={(item,index)=>keyExtractor(item,index)}
                data={providerList}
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
export default connect (mapStateToProps,{update_auth_state})(ChooseProviderScreen)