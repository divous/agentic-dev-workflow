# xUnit + Moq Test Patterns

## Basic Test Class Structure

```csharp
public class UserServiceTests
{
    private readonly Mock<IUserRepository> _userRepositoryMock;
    private readonly Mock<IPasswordHasher> _passwordHasherMock;
    private readonly UserService _sut;

    public UserServiceTests()
    {
        _userRepositoryMock = new Mock<IUserRepository>();
        _passwordHasherMock = new Mock<IPasswordHasher>();
        _sut = new UserService(_userRepositoryMock.Object, _passwordHasherMock.Object);
    }

    [Fact]
    public async Task CreateUserAsync_ValidInput_SavesAndReturnsDto()
    {
        // Arrange
        var dto = new CreateUserDto("jane@example.com", "Jane Smith", "securePass123");
        _userRepositoryMock.Setup(r => r.ExistsByEmailAsync("jane@example.com"))
            .ReturnsAsync(false);
        _passwordHasherMock.Setup(h => h.Hash("securePass123"))
            .Returns("hashedPassword");
        _userRepositoryMock.Setup(r => r.SaveAsync(It.IsAny<User>()))
            .ReturnsAsync((User u) => { u.Id = 1; return u; });

        // Act
        var result = await _sut.CreateUserAsync(dto);

        // Assert
        result.Email.Should().Be("jane@example.com");
        result.Name.Should().Be("Jane Smith");
        _userRepositoryMock.Verify(r => r.SaveAsync(It.IsAny<User>()), Times.Once);
    }

    [Fact]
    public async Task CreateUserAsync_DuplicateEmail_ThrowsDuplicateException()
    {
        // Arrange
        var dto = new CreateUserDto("existing@example.com", "Existing User", "pass123");
        _userRepositoryMock.Setup(r => r.ExistsByEmailAsync("existing@example.com"))
            .ReturnsAsync(true);

        // Act & Assert
        await Assert.ThrowsAsync<DuplicateEmailException>(
            () => _sut.CreateUserAsync(dto));
        _userRepositoryMock.Verify(r => r.SaveAsync(It.IsAny<User>()), Times.Never);
    }
}
```

## Key Attributes

| Attribute | Purpose |
|-----------|---------|
| `[Fact]` | Single test case |
| `[Theory]` | Parameterized test |
| `[InlineData]` | Inline parameter values |
| `[MemberData]` | Complex parameter data from a method/property |
| `[ClassData]` | Parameter data from a class |
| `[Collection]` | Share fixtures across test classes |
| `[Trait]` | Categorize tests (e.g., "Category", "Integration") |

## Parameterized Tests

```csharp
[Theory]
[InlineData("", "pass123")]
[InlineData(" ", "pass123")]
[InlineData(null, "pass123")]
public async Task CreateUserAsync_InvalidEmail_ThrowsValidation(string? email, string password)
{
    var dto = new CreateUserDto(email!, "Name", password);
    await Assert.ThrowsAsync<ValidationException>(
        () => _sut.CreateUserAsync(dto));
}

[Theory]
[InlineData(1, 10.00, 10.00)]
[InlineData(3, 5.50, 16.50)]
[InlineData(0, 10.00, 0.00)]
public void CalculateTotal_VariousQuantities_CorrectTotal(
    int qty, decimal price, decimal expected)
{
    var item = new OrderItem { Quantity = qty, Price = price };
    var result = _sut.CalculateTotal(new[] { item });
    result.Should().Be(expected);
}
```

## Integration Tests with WebApplicationFactory

```csharp
public class OrderControllerIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public OrderControllerIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                // Replace real DB with in-memory
                services.RemoveAll<DbContextOptions<AppDbContext>>();
                services.AddDbContext<AppDbContext>(options =>
                    options.UseInMemoryDatabase("TestDb"));
            });
        }).CreateClient();
    }

    [Fact]
    public async Task GetOrder_ExistingId_ReturnsOk()
    {
        var response = await _client.GetAsync("/api/orders/1");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task GetOrder_NonexistentId_ReturnsNotFound()
    {
        var response = await _client.GetAsync("/api/orders/99999");
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
```

## Moq Patterns

```csharp
// Basic setup
mock.Setup(r => r.FindByIdAsync(1)).ReturnsAsync(new User { Id = 1, Name = "Jane" });

// Setup with argument matching
mock.Setup(r => r.FindByIdAsync(It.IsAny<int>())).ReturnsAsync((User?)null);
mock.Setup(r => r.FindByEmailAsync(It.Is<string>(e => e.Contains("@")))).ReturnsAsync(user);

// Setup with callback
mock.Setup(r => r.SaveAsync(It.IsAny<User>()))
    .Callback<User>(u => u.Id = 42)
    .ReturnsAsync((User u) => u);

// Verify calls
mock.Verify(r => r.SaveAsync(It.IsAny<User>()), Times.Once);
mock.Verify(r => r.DeleteAsync(It.IsAny<int>()), Times.Never);
mock.Verify(r => r.FindByIdAsync(1), Times.Exactly(2));
```

## FluentAssertions Patterns

```csharp
// Value assertions
result.Should().Be(expected);
result.Should().NotBeNull();
result.Should().BeOfType<UserDto>();

// String assertions
name.Should().StartWith("Jane");
email.Should().Contain("@");

// Collection assertions
list.Should().HaveCount(3);
list.Should().Contain(item);
list.Should().BeEmpty();
list.Should().OnlyContain(x => x.IsActive);

// Exception assertions
Func<Task> act = () => _sut.CreateUserAsync(dto);
await act.Should().ThrowAsync<DuplicateEmailException>()
    .WithMessage("*already exists*");

// Nullable assertions
result.Should().BeNull();
result.Should().NotBeNull();

// Approximate numeric
total.Should().BeApproximately(16.50m, 0.01m);

// DateTime
createdAt.Should().BeCloseTo(DateTimeOffset.UtcNow, TimeSpan.FromSeconds(5));
```

## Common Mistakes to Avoid

- Using `Mock<ConcreteClass>` (mock interfaces, not implementations)
- Forgetting `async` on test methods that use `await`
- Not disposing `HttpClient` from `WebApplicationFactory`
- Using `Task.Result` in tests (use `await` instead)
- Sharing `DbContext` across tests without resetting state
- Forgetting `CancellationToken.None` when testing async methods
- Test data using "test", "foo", "bar" (use realistic data)
