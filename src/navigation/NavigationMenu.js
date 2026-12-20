import React from "react";
import { View } from "react-native";
import { white, line, row, blue, muted, light, center, fill } from "../theme";
import { Touchable, Title, AppText, Button } from "../components/controls";
import Nemo from "../components/Nemo";
import { navigationItems } from "./items";

export function NavigationMenu({
  isDesktop,
  navigate,
  page,
  name,
  session,
  token,
}) {
  return (
    <View
      style={
        isDesktop
          ? {
              width: 219,
              padding: 18,
              paddingTop: 29,
              gap: 9,
              backgroundColor: white,
              borderRightWidth: 1,
              borderColor: line,
            }
          : [
              row,
              {
                backgroundColor: white,
                borderTopWidth: 1,
                borderColor: line,
                paddingVertical: 10,
                gap: 0,
              },
            ]
      }
    >
      {isDesktop && (
        <Touchable
          onPress={() => navigate("Overview")}
          style={[row, { marginBottom: 30, paddingLeft: 6, gap: 4 }]}
        >
          <Nemo size={54} />
          <Title size={28}>Nemo</Title>
        </Touchable>
      )}
      {navigationItems.map(
        ({ page: destination, label, Icon, desktopOnly }) => {
          if (desktopOnly && !isDesktop) return null;
          const selected = destination === page;
          const color = selected ? blue : muted;
          const isChat = destination === "Ask Nemo";
          return (
            <Touchable
              key={destination}
              onPress={() => navigate(destination)}
              style={
                isDesktop
                  ? [
                      row,
                      {
                        backgroundColor: selected ? light : white,
                        borderRadius: 14,
                        padding: 15,
                        gap: 13,
                      },
                      desktopOnly && { marginTop: "auto" },
                    ]
                  : [center, fill, { gap: 4 }]
              }
            >
              {isChat && !isDesktop ? (
                <Nemo size={34} />
              ) : (
                <Icon size={21} color={isChat ? blue : color} />
              )}
              <AppText
                weight={selected ? 800 : 700}
                tint={color}
                size={isDesktop ? 15 : 11}
              >
                {isDesktop ? destination : label}
              </AppText>
            </Touchable>
          );
        },
      )}
      {isDesktop && (
        <View
          style={{
            borderTopWidth: 1,
            borderColor: line,
            paddingTop: 18,
            gap: 14,
          }}
        >
          <Touchable onPress={() => navigate("Settings")} style={row}>
            <View
              style={[
                center,
                {
                  width: 40,
                  height: 40,
                  borderRadius: 22,
                  backgroundColor: light,
                },
              ]}
            >
              <AppText tint={blue} weight={800}>
                {name
                  .split(" ")
                  .slice(0, 2)
                  .map((x) => x[0])
                  .join("")
                  .toUpperCase()}
              </AppText>
            </View>
            <View style={fill}>
              <AppText numberOfLines={1} weight={800}>
                {name}
              </AppText>
              <AppText tint={muted} size={12} numberOfLines={1}>
                {session.email || "Demo workspace"}
              </AppText>
            </View>
          </Touchable>
          {!token && (
            <Button soft onPress={() => navigate("Login")}>
              Sign in
            </Button>
          )}
        </View>
      )}
    </View>
  );
}
