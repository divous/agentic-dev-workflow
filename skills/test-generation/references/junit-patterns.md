# JUnit 5 + Mockito Test Patterns

## Basic Test Class Structure

```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Nested
    @DisplayName("createUser")
    class CreateUser {

        @Test
        void createUser_validInput_savesAndReturnsDto() {
            // Arrange
            CreateUserDto dto = new CreateUserDto("jane@example.com", "Jane Smith", "securePass123");
            when(userRepository.existsByEmail("jane@example.com")).thenReturn(false);
            when(passwordEncoder.encode("securePass123")).thenReturn("hashedPassword");
            when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
                User user = invocation.getArgument(0);
                user.setId(1L);
                return user;
            });

            // Act
            UserDto result = userService.createUser(dto);

            // Assert
            assertThat(result.getEmail()).isEqualTo("jane@example.com");
            assertThat(result.getName()).isEqualTo("Jane Smith");
            verify(userRepository).save(any(User.class));
        }

        @Test
        void createUser_duplicateEmail_throwsDuplicateException() {
            // Arrange
            CreateUserDto dto = new CreateUserDto("existing@example.com", "Existing User", "pass123");
            when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

            // Act & Assert
            assertThrows(DuplicateEmailException.class, () -> userService.createUser(dto));
            verify(userRepository, never()).save(any());
        }
    }
}
```

## Key Annotations

| Annotation | Purpose |
|------------|---------|
| `@ExtendWith(MockitoExtension.class)` | Enable Mockito in JUnit 5 |
| `@Mock` | Create mock instance |
| `@InjectMocks` | Inject mocks into class under test |
| `@Nested` | Group related tests |
| `@DisplayName` | Human-readable test name |
| `@ParameterizedTest` | Data-driven test |
| `@ValueSource` / `@CsvSource` / `@MethodSource` | Parameterized data providers |
| `@BeforeEach` / `@AfterEach` | Setup/teardown per test |

## Parameterized Tests

```java
@ParameterizedTest
@ValueSource(strings = {"", " ", "  "})
void createUser_blankName_throwsValidation(String name) {
    CreateUserDto dto = new CreateUserDto("user@example.com", name, "pass123");
    assertThrows(ValidationException.class, () -> userService.createUser(dto));
}

@ParameterizedTest
@CsvSource({
    "1, 10.00, 10.00",
    "3, 5.50,  16.50",
    "0, 10.00, 0.00"
})
void calculateTotal_variousQuantities_correctTotal(int qty, BigDecimal price, BigDecimal expected) {
    OrderItem item = new OrderItem(qty, price);
    BigDecimal result = orderService.calculateTotal(List.of(item));
    assertThat(result).isEqualByComparingTo(expected);
}
```

## Spring Boot Sliced Tests

### Controller Tests (`@WebMvcTest`)

```java
@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @Test
    void getUser_existingId_returnsUser() throws Exception {
        when(userService.findById(1L)).thenReturn(Optional.of(new UserDto(1L, "jane@example.com", "Jane")));

        mockMvc.perform(get("/api/users/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("jane@example.com"));
    }

    @Test
    void getUser_nonexistentId_returns404() throws Exception {
        when(userService.findById(99L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/users/99"))
            .andExpect(status().isNotFound());
    }
}
```

### Repository Tests (`@DataJpaTest`)

```java
@DataJpaTest
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByEmail_existingEmail_returnsUser() {
        User user = new User();
        user.setEmail("jane@example.com");
        user.setName("Jane Smith");
        userRepository.save(user);

        Optional<User> found = userRepository.findByEmail("jane@example.com");

        assertThat(found).isPresent();
        assertThat(found.get().getName()).isEqualTo("Jane Smith");
    }
}
```

## Assertion Patterns (AssertJ preferred)

```java
// Value assertions
assertThat(result).isEqualTo(expected);
assertThat(result).isNotNull();
assertThat(result).isNull();

// Collection assertions
assertThat(list).hasSize(3);
assertThat(list).contains(item);
assertThat(list).isEmpty();

// Exception assertions
assertThatThrownBy(() -> service.method())
    .isInstanceOf(CustomException.class)
    .hasMessage("Expected message");

// Optional assertions
assertThat(optional).isPresent();
assertThat(optional).isEmpty();

// Verify mock interactions
verify(repository).save(any(User.class));
verify(repository, never()).delete(any());
verify(repository, times(2)).findById(anyLong());
```

## Common Mistakes to Avoid

- Mocking the class under test (mock only its dependencies)
- Using `@SpringBootTest` for unit tests (too slow, use sliced tests)
- Tests without assertions (calling methods but not checking results)
- Excessive mocking (if everything is mocked, you're testing nothing)
- Test data using "test", "foo", "bar" (use realistic data)
- Sharing mutable state between tests via class fields
